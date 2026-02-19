import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic/client'
import { buildGenerationPrompt } from '@/lib/templates'
import { QuestionnaireAnswers, GeneratedArtifacts } from '@/lib/types'

export const maxDuration = 120 // allow up to 2 minutes for generation

// POST /api/generate — generate all four artifacts for a session
export async function POST(req: NextRequest) {
  const supabase = createServerClient()

  try {
    const { session_id } = await req.json()

    if (!session_id) {
      return NextResponse.json({ error: 'session_id is required' }, { status: 400 })
    }

    // 1. Load the session
    const { data: session, error: sessionError } = await supabase
      .from('project_sessions')
      .select('id, status, questionnaire_answers')
      .eq('id', session_id)
      .single()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    if (!session.questionnaire_answers) {
      return NextResponse.json(
        { error: 'Questionnaire must be completed before generating artifacts' },
        { status: 422 }
      )
    }

    // 2. Mark as generating
    await supabase
      .from('project_sessions')
      .update({ status: 'generating' })
      .eq('id', session_id)

    // 3. Build prompt and call Claude
    const prompt = buildGenerationPrompt(session.questionnaire_answers as QuestionnaireAnswers)

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 8192,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    // 4. Extract text content
    const rawText = message.content
      .filter(block => block.type === 'text')
      .map(block => (block as { type: 'text'; text: string }).text)
      .join('')

    // 5. Parse JSON — strip any accidental markdown fences
    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/, '')
      .trim()

    let artifacts: GeneratedArtifacts
    try {
      artifacts = JSON.parse(cleaned)
    } catch {
      // Mark as error and surface the raw response for debugging
      await supabase
        .from('project_sessions')
        .update({ status: 'error' })
        .eq('id', session_id)
      console.error('[generate] Failed to parse LLM response:', rawText.slice(0, 500))
      return NextResponse.json(
        { error: 'Generation failed: could not parse model response. Please retry.' },
        { status: 502 }
      )
    }

    // 6. Validate all four artifacts are present
    const required: (keyof GeneratedArtifacts)[] = [
      'build_spec',
      'architecture_discovery_sheet',
      'technical_design_summary',
      'implementation_prompt',
    ]
    for (const key of required) {
      if (!artifacts[key] || typeof artifacts[key] !== 'string') {
        await supabase
          .from('project_sessions')
          .update({ status: 'error' })
          .eq('id', session_id)
        return NextResponse.json(
          { error: `Generation failed: missing artifact "${key}". Please retry.` },
          { status: 502 }
        )
      }
    }

    // 7. Write artifacts back to session
    const { error: updateError } = await supabase
      .from('project_sessions')
      .update({
        build_spec: artifacts.build_spec,
        architecture_discovery_sheet: artifacts.architecture_discovery_sheet,
        technical_design_summary: artifacts.technical_design_summary,
        implementation_prompt: artifacts.implementation_prompt,
        status: 'complete',
      })
      .eq('id', session_id)

    if (updateError) throw updateError

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[POST /api/generate]', err)

    // Best-effort: mark session as error
    try {
      const { session_id } = await req.json().catch(() => ({}))
      if (session_id) {
        await supabase
          .from('project_sessions')
          .update({ status: 'error' })
          .eq('id', session_id)
      }
    } catch {}

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
