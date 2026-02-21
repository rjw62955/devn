import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import JSZip from 'jszip'

export const runtime = 'nodejs'

const ARTIFACT_KEYS = [
  { key: 'build_spec', filename: '1_build_spec' },
  { key: 'architecture_discovery_sheet', filename: '2_architecture_discovery_sheet' },
  { key: 'technical_design_summary', filename: '3_technical_design_summary' },
  { key: 'implementation_prompt', filename: '4_implementation_prompt' },
]

// GET /api/download?session_id=...&format=text
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const session_id = searchParams.get('session_id')

  if (!session_id) {
    return NextResponse.json({ error: 'session_id is required' }, { status: 400 })
  }

  const supabase = createServerClient()
  const { data: session, error } = await supabase
    .from('project_sessions')
    .select('title, build_spec, architecture_discovery_sheet, technical_design_summary, implementation_prompt, status')
    .eq('id', session_id)
    .single()

  if (error || !session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 })
  }

  if (session.status !== 'complete') {
    return NextResponse.json({ error: 'Artifacts are not ready yet' }, { status: 409 })
  }

  // Build ZIP with all four artifacts as .md files
  const zip = new JSZip()
  const safeTitle = (session.title as string)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .slice(0, 40)

  for (const { key, filename } of ARTIFACT_KEYS) {
    const content = session[key as keyof typeof session] as string
    if (content) {
      zip.file(`${filename}.md`, content)
    }
  }

  const zipBuffer = await zip.generateAsync({ type: 'arraybuffer' })

  return new NextResponse(zipBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${safeTitle}_probie_artifacts.zip"`,
    },
  })
}
