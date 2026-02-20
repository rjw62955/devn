import { NextRequest, NextResponse } from 'next/server'
import { anthropic } from '@/lib/anthropic/client'

interface FieldInput {
  key: string
  label: string
  answer: unknown
}

// POST /api/validate — check questionnaire step answers for quality
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { stepTitle, fields } = body as { stepTitle: string; fields: FieldInput[] }

    const fieldSummary = fields
      .map(f => {
        const ans = Array.isArray(f.answer)
          ? f.answer.join(', ')
          : String(f.answer ?? '')
        return `- ${f.label}: ${ans || '(blank)'}`
      })
      .join('\n')

    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: `You are reviewing questionnaire answers for a software project planning tool.

Step: "${stepTitle}"

Answers:
${fieldSummary}

Flag any answers that are confused, off-topic, nonsensical, or clearly not a meaningful response to the question. Do NOT flag blank answers or "I don't know" — those are perfectly acceptable. Only flag answers where the user appears to have misunderstood the question or given an irrelevant response.

Return JSON only with no explanation: {"warnings": [{"key": "field_key", "label": "field_label", "message": "brief one-sentence explanation of the issue"}]}

If there is nothing to flag, return: {"warnings": []}`,
        },
      ],
    })

    const text =
      response.content[0].type === 'text' ? response.content[0].text.trim() : ''

    let warnings: Array<{ key: string; label: string; message: string }> = []
    try {
      const cleaned = text.replace(/^```(?:json)?\n?|\n?```$/g, '').trim()
      const parsed = JSON.parse(cleaned)
      warnings = Array.isArray(parsed.warnings) ? parsed.warnings : []
    } catch {
      // Parse failed — return no warnings rather than blocking the user
    }

    return NextResponse.json({ ok: warnings.length === 0, warnings })
  } catch (err) {
    console.error('[POST /api/validate]', err)
    // Return empty warnings on error so users are never blocked
    return NextResponse.json({ ok: true, warnings: [] })
  }
}
