import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic/client'
import { buildGenerationPrompt } from '@/lib/templates'
import { StructuredSchema, GeneratedArtifacts } from '@/lib/types'

export const maxDuration = 120 // allow up to 2 minutes for generation

// POST /api/generate — generate all four artifacts from the structured schema
export async function POST(req: NextRequest) {
  const supabase = createServerClient()
  let session_id: string | null = null

  try {
    const body = await req.json()
    session_id = body.session_id

    if (!session_id) {
      return NextResponse.json({ error: 'session_id is required' }, { status: 400 })
    }

    // 1. Load the session
    const { data: session, error: sessionError } = await supabase
      .from('project_sessions')
      .select('id, status, structured_schema')
      .eq('id', session_id)
      .single()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    if (!session.structured_schema) {
      return NextResponse.json(
        { error: 'Structured schema must exist before generating artifacts' },
        { status: 422 }
      )
    }

    // 2. Mark as generating
    await supabase
      .from('project_sessions')
      .update({ status: 'generating' })
      .eq('id', session_id)

    // 3. Build prompt and call Claude
    const prompt = buildGenerationPrompt(session.structured_schema as StructuredSchema)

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

    if (session_id) {
      try {
        await supabase
          .from('project_sessions')
          .update({ status: 'error' })
          .eq('id', session_id)
      } catch { /* best-effort */ }
    }

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
