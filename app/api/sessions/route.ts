import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

// POST /api/sessions — create a new session
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, project_description, selected_documents } = body

    if (!title?.trim() || !project_description?.trim()) {
      return NextResponse.json(
        { error: 'title and project_description are required' },
        { status: 400 }
      )
    }

    const supabase = createServerClient()
    const row: Record<string, unknown> = {
      title: title.trim(),
      project_description: project_description.trim(),
    }
    if (Array.isArray(selected_documents)) {
      row.selected_documents = selected_documents
    }

    const { data, error } = await supabase
      .from('project_sessions')
      .insert(row)
      .select('id')
      .single()

    if (error) throw error

    return NextResponse.json({ id: data.id }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/sessions]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
