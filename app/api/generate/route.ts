import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic/client'
import { buildGenerationPrompt } from '@/lib/templates'
import { StructuredSchema, GeneratedArtifacts } from '@/lib/types'
import { ALL_DOC_KEYS } from '@/lib/documents'

export const maxDuration = 120 // allow up to 2 minutes for generation

async function failSession(supabase: ReturnType<typeof createServerClient>, session_id: string, reason: string) {
  console.error(`[generate] FAIL session=${session_id} reason=${reason}`)
  await supabase
    .from('project_sessions')
    .update({ status: 'error', generation_error: reason })
    .eq('id', session_id)
}

// POST /api/generate — generate selected artifacts from the structured schema
export async function POST(req: NextRequest) {
  const supabase = createServerClient()
  let session_id: string | null = null

  try {
    const body = await req.json()
    session_id = body.session_id

    if (!session_id) {
      return NextResponse.json({ error: 'session_id is required' }, { status: 400 })
    }

    console.log(`[generate] START session=${session_id}`)

    // 1. Load the session
    const { data: session, error: sessionError } = await supabase
      .from('project_sessions')
      .select('id, status, structured_schema, selected_documents')
      .eq('id', session_id)
      .single()

    if (sessionError || !session) {
      console.error(`[generate] Session not found session=${session_id}`, sessionError)
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    if (!session.structured_schema) {
      return NextResponse.json(
        { error: 'Structured schema must exist before generating artifacts' },
        { status: 422 }
      )
    }

    const selectedDocs: string[] =
      Array.isArray(session.selected_documents) && session.selected_documents.length > 0
        ? (session.selected_documents as string[])
        : ALL_DOC_KEYS

    console.log(`[generate] selectedDocs=${selectedDocs.join(',')}`)

    // 2. Mark as generating, clear any previous error
    await supabase
      .from('project_sessions')
      .update({ status: 'generating', generation_error: null })
      .eq('id', session_id)

    // 3. Build prompt and call Claude
    const prompt = buildGenerationPrompt(session.structured_schema as StructuredSchema, selectedDocs)
    console.log(`[generate] Prompt length=${prompt.length} chars, calling Claude…`)

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 16000,
      messages: [{ role: 'user', content: prompt }],
    })

    const stopReason = message.stop_reason
    const inputTokens = message.usage?.input_tokens
    const outputTokens = message.usage?.output_tokens
    console.log(`[generate] Claude done stop_reason=${stopReason} input_tokens=${inputTokens} output_tokens=${outputTokens}`)

    if (stopReason === 'max_tokens') {
      const msg = `Response was cut off — output hit the token limit (${outputTokens} tokens used). Try selecting fewer documents.`
      await failSession(supabase, session_id, msg)
      return NextResponse.json({ error: msg }, { status: 502 })
    }

    // 4. Extract text content
    const rawText = message.content
      .filter(block => block.type === 'text')
      .map(block => (block as { type: 'text'; text: string }).text)
      .join('')

    console.log(`[generate] Raw response length=${rawText.length} chars`)

    // 5. Parse JSON — strip markdown fences if present
    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/, '')
      .trim()

    let artifacts: GeneratedArtifacts
    try {
      artifacts = JSON.parse(cleaned)
    } catch (parseErr) {
      const preview = rawText.slice(0, 300)
      console.error(`[generate] JSON parse failed. Preview: ${preview}`)
      const msg = `Could not parse model response as JSON. stop_reason=${stopReason}. Response started with: ${preview}`
      await failSession(supabase, session_id, msg)
      return NextResponse.json(
        { error: 'Generation failed: could not parse model response. Please retry.' },
        { status: 502 }
      )
    }

    // 6. Validate only selected artifacts are present
    for (const key of selectedDocs) {
      const val = artifacts[key as keyof GeneratedArtifacts]
      if (!val || typeof val !== 'string') {
        const msg = `Model response missing artifact "${key}". Keys returned: ${Object.keys(artifacts).join(', ')}`
        console.error(`[generate] ${msg}`)
        await failSession(supabase, session_id, msg)
        return NextResponse.json(
          { error: `Generation failed: missing artifact "${key}". Please retry.` },
          { status: 502 }
        )
      }
    }

    console.log(`[generate] All artifacts present, writing to DB…`)

    // 7. Write only selected artifacts back to session
    const artifactUpdate: Record<string, string | null> = { status: 'complete', generation_error: null }
    for (const key of selectedDocs) {
      artifactUpdate[key] = artifacts[key as keyof GeneratedArtifacts]
    }

    const { error: updateError } = await supabase
      .from('project_sessions')
      .update(artifactUpdate)
      .eq('id', session_id)

    if (updateError) throw updateError

    console.log(`[generate] DONE session=${session_id}`)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[POST /api/generate] Unhandled error:', err)

    if (session_id) {
      try {
        const msg = err instanceof Error ? err.message : String(err)
        await failSession(supabase, session_id, msg)
      } catch { /* best-effort */ }
    }

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
