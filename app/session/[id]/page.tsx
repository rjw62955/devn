'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArtifactTabs } from '@/components/artifacts/ArtifactTabs'
import { StructuredSchemaReview } from '@/components/review/StructuredSchemaReview'
import { ProjectSession, StructuredSchema } from '@/lib/types'

const POLL_INTERVAL_MS = 3000

// DB column → UI label mapping (per the new document set)
const ARTIFACT_LABELS = [
  { key: 'implementation_prompt', label: 'Initiation Prompt' },
  { key: 'build_spec', label: 'PRD' },
  { key: 'technical_design_summary', label: 'Technical Spec' },
  { key: 'architecture_discovery_sheet', label: 'Task List' },
]

export default function SessionPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [session, setSession] = useState<ProjectSession | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [generationError, setGenerationError] = useState(false)
  const [confirmingGenerate, setConfirmingGenerate] = useState(false)
  const [copyAllDone, setCopyAllDone] = useState(false)
  const translationTriggered = useRef(false)

  const fetchSession = useCallback(async () => {
    const res = await fetch(`/api/sessions/${id}`)
    if (res.status === 404) {
      setNotFound(true)
      return null
    }
    const data: ProjectSession = await res.json()
    setSession(data)
    return data
  }, [id])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>

    async function poll() {
      const data = await fetchSession()
      if (!data) return

      if (data.status === 'complete') return
      if (data.status === 'error') {
        setGenerationError(true)
        return
      }

      // Trigger translation exactly once when narrative answers are ready
      if (data.status === 'answers_complete' && !translationTriggered.current) {
        translationTriggered.current = true
        fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session_id: id }),
        })
      }

      // Keep polling until we reach translation_complete or complete
      if (data.status !== 'translation_complete') {
        timer = setTimeout(poll, POLL_INTERVAL_MS)
      }
    }

    poll()
    return () => clearTimeout(timer)
  }, [fetchSession, id])

  async function handleConfirmGenerate(editedSchema: StructuredSchema) {
    if (!session) return
    setConfirmingGenerate(true)
    setGenerationError(false)

    try {
      // Save the (possibly edited) schema back to the session
      await fetch(`/api/sessions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ structured_schema: editedSchema }),
      })

      // Trigger generation
      fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: id }),
      })

      // Optimistically show generating state and start polling
      setSession(prev => prev ? { ...prev, status: 'generating' } : prev)

      let timer: ReturnType<typeof setTimeout>
      const poll = async () => {
        const data = await fetchSession()
        if (!data) return
        if (data.status === 'complete') { setConfirmingGenerate(false); return }
        if (data.status === 'error') { setGenerationError(true); setConfirmingGenerate(false); return }
        timer = setTimeout(poll, POLL_INTERVAL_MS)
      }
      poll()
    } catch {
      setGenerationError(true)
      setConfirmingGenerate(false)
    }
  }

  async function handleRetry() {
    if (!session) return
    setGenerationError(false)
    setSession(prev => prev ? { ...prev, status: 'generating' } : prev)

    fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: id }),
    })

    let timer: ReturnType<typeof setTimeout>
    const poll = async () => {
      const data = await fetchSession()
      if (!data) return
      if (data.status === 'complete') return
      if (data.status === 'error') { setGenerationError(true); return }
      timer = setTimeout(poll, POLL_INTERVAL_MS)
    }
    poll()
  }

  // ── Not found ────────────────────────────────────────────
  if (notFound) {
    return (
      <CenteredMessage>
        <h2 className="text-xl font-semibold text-white mb-2">Session not found</h2>
        <p className="text-zinc-400 text-sm mb-6">
          This link may be invalid or the session may have been deleted.
        </p>
        <button
          onClick={() => router.push('/')}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          Start a new session
        </button>
      </CenteredMessage>
    )
  }

  // ── Error ────────────────────────────────────────────────
  if (generationError) {
    return (
      <CenteredMessage>
        <h2 className="text-xl font-semibold text-white mb-2">Generation failed</h2>
        <p className="text-zinc-400 text-sm mb-4">
          Something went wrong while generating your documents. Your answers are saved.
        </p>
        {session?.generation_error && (
          <pre className="mb-5 rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-xs text-red-300 text-left whitespace-pre-wrap break-words max-w-sm">
            {session.generation_error}
          </pre>
        )}
        <button
          onClick={handleRetry}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          Try again
        </button>
      </CenteredMessage>
    )
  }

  // ── Translating (AI is interpreting narrative answers) ───
  if (!session || session.status === 'answers_complete' || session.status === 'translating') {
    return (
      <CenteredMessage>
        <div className="flex flex-col items-center gap-5">
          <Spinner />
          <div className="text-center">
            <h2 className="text-xl font-semibold text-white">Interpreting your answers…</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Probie is translating your description into a structured app schema.
              This takes a few seconds.
            </p>
          </div>
        </div>
      </CenteredMessage>
    )
  }

  // ── Review ───────────────────────────────────────────────
  if (session.status === 'translation_complete' && session.structured_schema) {
    return (
      <main className="min-h-screen">
        <div className="border-b border-zinc-800 px-4 py-4">
          <div className="max-w-2xl mx-auto">
            <span className="text-lg font-bold text-white">Probie</span>
            <span className="ml-3 text-sm text-zinc-400">{session.title}</span>
          </div>
        </div>
        <StructuredSchemaReview
          schema={session.structured_schema}
          onConfirm={handleConfirmGenerate}
          loading={confirmingGenerate}
        />
      </main>
    )
  }

  // ── Generating ───────────────────────────────────────────
  if (session.status === 'generating' || confirmingGenerate) {
    return (
      <CenteredMessage>
        <div className="flex flex-col items-center gap-5">
          <Spinner />
          <div className="text-center">
            <h2 className="text-xl font-semibold text-white">Generating your documents…</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Probie is building your four documents from the confirmed structure.
              This usually takes 15–30 seconds.
            </p>
          </div>
        </div>
      </CenteredMessage>
    )
  }

  // ── Complete ─────────────────────────────────────────────
  if (session.status !== 'complete') {
    return (
      <CenteredMessage>
        <Spinner />
      </CenteredMessage>
    )
  }

  const artifacts = ARTIFACT_LABELS.map(({ key, label }) => ({
    key,
    label,
    content: (session[key as keyof ProjectSession] as string) || '',
  })).filter(a => a.content)

  const allArtifactsText = artifacts
    .map(a => `# ${a.label}\n\n${a.content}`)
    .join('\n\n---\n\n')

  async function handleCopyAll() {
    try {
      await navigator.clipboard.writeText(allArtifactsText)
    } catch {
      const el = document.createElement('textarea')
      el.value = allArtifactsText
      el.style.position = 'absolute'
      el.style.opacity = '0'
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopyAllDone(true)
    setTimeout(() => setCopyAllDone(false), 2000)
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <div className="border-b border-zinc-800 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div>
            <span className="text-lg font-bold text-white">Probie</span>
            <span className="ml-3 text-sm text-zinc-200">{session.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAll}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                copyAllDone
                  ? 'border-green-700 text-green-400 bg-green-900/20'
                  : 'border-zinc-500 text-zinc-100 hover:border-zinc-400 hover:text-white'
              }`}
            >
              {copyAllDone ? '✓ Copied!' : 'Copy All'}
            </button>
            <a
              href={`/api/download?session_id=${id}&format=text`}
              className="rounded-lg border border-zinc-500 px-4 py-2 text-sm font-medium text-zinc-100 hover:border-zinc-400 hover:text-white transition-colors"
            >
              Download All (.zip)
            </a>
          </div>
        </div>
      </div>

      {/* Artifacts */}
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">{session.title}</h1>
          <p className="mt-1 text-sm text-zinc-300">
            Your documents are ready. Bookmark this page — the URL is your permanent link.
          </p>
        </div>

        <div className="mb-5 rounded-lg border border-indigo-600 bg-indigo-800/50 px-4 py-3">
          <p className="text-sm text-indigo-100">
            <span className="font-semibold">Give these to your AI in the order shown</span> — start with the Initiation Prompt. The other three provide supporting context.
          </p>
        </div>

        <ArtifactTabs artifacts={artifacts} />
      </div>
    </main>
  )
}

// ── Shared layout helpers ────────────────────────────────────

function CenteredMessage({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md w-full text-center">{children}</div>
    </main>
  )
}

function Spinner() {
  return (
    <div className="h-12 w-12 rounded-full border-4 border-zinc-700 border-t-indigo-500 animate-spin" />
  )
}
