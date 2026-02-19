'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArtifactTabs } from '@/components/artifacts/ArtifactTabs'
import { ProjectSession } from '@/lib/types'

const POLL_INTERVAL_MS = 3000

const ARTIFACT_LABELS = [
  { key: 'build_spec', label: 'Build Spec' },
  { key: 'architecture_discovery_sheet', label: 'Architecture Discovery Sheet' },
  { key: 'technical_design_summary', label: 'Technical Design Summary' },
  { key: 'implementation_prompt', label: 'Implementation Prompt' },
]

export default function SessionPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [session, setSession] = useState<ProjectSession | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [generationError, setGenerationError] = useState(false)
  const generationTriggered = useRef(false)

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

      // Trigger generation exactly once when answers are ready
      if (data.status === 'answers_complete' && !generationTriggered.current) {
        generationTriggered.current = true
        fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session_id: id }),
        })
      }

      timer = setTimeout(poll, POLL_INTERVAL_MS)
    }

    poll()
    return () => clearTimeout(timer)
  }, [fetchSession, id])

  async function handleRetry() {
    if (!session) return
    setGenerationError(false)
    setSession(prev => prev ? { ...prev, status: 'generating' } : prev)

    await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: id }),
    })

    // Resume polling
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
        <p className="text-zinc-400 text-sm mb-6">
          Something went wrong while generating your artifacts. Your answers are saved.
        </p>
        <button
          onClick={handleRetry}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          Try again
        </button>
      </CenteredMessage>
    )
  }

  // ── Loading / Generating ─────────────────────────────────
  if (!session || session.status !== 'complete') {
    return (
      <CenteredMessage>
        <div className="flex flex-col items-center gap-5">
          <Spinner />
          <div className="text-center">
            <h2 className="text-xl font-semibold text-white">Generating your artifacts…</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Dev&apos;n is analyzing your answers and building your four documents.
              This usually takes 15–30 seconds.
            </p>
          </div>
        </div>
      </CenteredMessage>
    )
  }

  // ── Complete ─────────────────────────────────────────────
  const artifacts = ARTIFACT_LABELS.map(({ key, label }) => ({
    key,
    label,
    content: (session[key as keyof ProjectSession] as string) || '',
  })).filter(a => a.content)

  return (
    <main className="min-h-screen">
      {/* Header */}
      <div className="border-b border-zinc-800 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div>
            <span className="text-lg font-bold text-white">Dev&apos;n</span>
            <span className="ml-3 text-sm text-zinc-400">{session.title}</span>
          </div>
          <a
            href={`/api/download?session_id=${id}&format=text`}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 hover:border-zinc-500 hover:text-white transition-colors"
          >
            Download All (.zip)
          </a>
        </div>
      </div>

      {/* Artifacts */}
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">{session.title}</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Your four build artifacts are ready. Bookmark this page — the URL is your permanent link.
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
