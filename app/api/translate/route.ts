import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic/client'
import { NarrativeAnswers, StructuredSchema } from '@/lib/types'

export const maxDuration = 60

const TRANSLATION_SYSTEM_PROMPT = `You are an expert software architect. Your job is to extract a structured technical schema from a user's plain-English description of an app idea.

Rules:
- Extract only what the user explicitly describes or clearly implies.
- Make reasonable, minimal assumptions to fill in obvious gaps (e.g. if the user mentions "log in", authentication_required is true).
- Do NOT invent features the user did not mention.
- If something is genuinely unknown or unspecified, use an empty array [] or empty string "".
- scalability_stage should be one of: "not a concern", "future concern", "immediate concern".
- core_fields is a map of object name → list of field names for that object.

Return valid JSON only. No markdown fences. No explanation. No text outside the JSON object.

The JSON must match this exact shape:
{
  "app_summary": "",
  "target_user": "",
  "core_objects": [],
  "core_fields": {},
  "secondary_objects": [],
  "actions": [],
  "user_flow": [],
  "business_rules": [],
  "automations": [],
  "external_dependencies": [],
  "data_persistence": [],
  "platforms": [],
  "authentication_required": false,
  "real_time_required": false,
  "scalability_stage": ""
}`

function buildTranslationPrompt(answers: NarrativeAnswers): string {
  return `Translate the following user's app description into the structured schema.

## USER'S ANSWERS

**What problem does it solve?**
${answers.problem}

**Who is it for?**
${answers.users}

**How does it work (start to finish)?**
${answers.flow}

**What does it need to remember?**
${answers.data}

**Who else is involved?**
${answers.multi_user}

**Does anything happen automatically?**
${answers.automations}

**Rules and limitations?**
${answers.rules}

Extract and return the structured schema now.`
}

// POST /api/translate — translate narrative answers into structured schema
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
      .select('id, status, narrative_answers')
      .eq('id', session_id)
      .single()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    if (!session.narrative_answers) {
      return NextResponse.json(
        { error: 'Narrative answers must be submitted before translating' },
        { status: 422 }
      )
    }

    // 2. Mark as translating
    await supabase
      .from('project_sessions')
      .update({ status: 'translating' })
      .eq('id', session_id)

    // 3. Call Claude to translate
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 2048,
      system: TRANSLATION_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: buildTranslationPrompt(session.narrative_answers as NarrativeAnswers),
        },
      ],
    })

    // 4. Extract and parse JSON
    const rawText = message.content
      .filter(block => block.type === 'text')
      .map(block => (block as { type: 'text'; text: string }).text)
      .join('')

    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/, '')
      .trim()

    let schema: StructuredSchema
    try {
      schema = JSON.parse(cleaned)
    } catch {
      await supabase
        .from('project_sessions')
        .update({ status: 'error' })
        .eq('id', session_id)
      console.error('[translate] Failed to parse LLM response:', rawText.slice(0, 500))
      return NextResponse.json(
        { error: 'Translation failed: could not parse model response. Please retry.' },
        { status: 502 }
      )
    }

    // 5. Save schema and advance status
    const { error: updateError } = await supabase
      .from('project_sessions')
      .update({ structured_schema: schema, status: 'translation_complete' })
      .eq('id', session_id)

    if (updateError) throw updateError

    return NextResponse.json({ success: true, schema })
  } catch (err) {
    console.error('[POST /api/translate]', err)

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
