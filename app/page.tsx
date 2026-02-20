'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const DOCUMENTS = [
  {
    id: 'Implementation Prompt',
    label: 'Implementation Prompt',
    description: 'The one-shot prompt. Give this to your AI first.',
    accent: 'border-indigo-400 bg-indigo-200/90 text-zinc-900',
    dot: 'bg-indigo-500',
  },
  {
    id: 'Build Spec',
    label: 'Build Spec',
    description: 'Scope, objects, actions, and the main flow.',
    accent: 'border-violet-400 bg-violet-200/90 text-zinc-900',
    dot: 'bg-violet-500',
  },
  {
    id: 'Architecture Discovery Sheet',
    label: 'Architecture Discovery Sheet',
    description: 'Platform, data model, and integrations.',
    accent: 'border-sky-400 bg-sky-200/90 text-zinc-900',
    dot: 'bg-sky-500',
  },
  {
    id: 'Technical Design Summary',
    label: 'Technical Design Summary',
    description: 'Your stack decisions locked in.',
    accent: 'border-teal-400 bg-teal-200/90 text-zinc-900',
    dot: 'bg-teal-500',
  },
]

export default function LandingPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedDocs, setSelectedDocs] = useState<string[]>(DOCUMENTS.map(d => d.id))

  function toggleDoc(id: string) {
    setSelectedDocs(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    )
  }

  async function handleStart(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !description.trim()) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), project_description: description.trim() }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to start session')
      }

      const { id } = await res.json()

      // Encode selected documents as a query param
      const docsParam = selectedDocs.map(d => encodeURIComponent(d)).join(',')
      router.push(`/questionnaire?session=${id}&docs=${docsParam}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
        <span className="text-lg font-bold text-white">Dev&apos;n</span>
        <Link
          href="/help"
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          How it works →
        </Link>
      </nav>

      <div className="flex flex-col items-center px-4 py-16">
        <div className="w-full max-w-xl">
          {/* Hero */}
          <div className="mb-10 text-center">
            <h1 className="text-5xl font-bold tracking-tight text-white mb-4">
              Dev&apos;n
            </h1>
            <p className="text-lg text-zinc-300 leading-relaxed mb-3">
              <span className="text-indigo-400 font-semibold">Turn your idea into context your AI coder can actually use.</span>
            </p>
            <p className="text-sm text-zinc-400 leading-relaxed mb-2">
              Answer a short questionnaire. Get four build documents — engineered to give your coding AI enough context to produce a near-complete first draft in a single prompt.
            </p>
            <p className="text-xs text-zinc-500 italic">
              Not a chatbot. Not a coding assistant. A context machine for vibe coders.
            </p>
          </div>

          {/* Start form */}
          <form onSubmit={handleStart} className="space-y-5">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-white mb-1.5">
                Project name
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. TaskFlow, BudgetBuddy, MyApp"
                required
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-white mb-1.5">
                Describe your project idea
              </label>
              <textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="What does it do? Who is it for? What problem does it solve?"
                required
                rows={4}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
              />
            </div>

            {/* Document selection */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-white">
                  Documents to generate
                </label>
                <span className="text-xs text-white">
                  {selectedDocs.length === DOCUMENTS.length ? 'All selected' : `${selectedDocs.length} selected`}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mb-3">
                Select all if starting a new project — we recommend generating all four.
              </p>
              <div className="grid grid-cols-1 gap-2">
                {DOCUMENTS.map(doc => {
                  const checked = selectedDocs.includes(doc.id)
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => toggleDoc(doc.id)}
                      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                        checked
                          ? doc.accent
                          : 'border-zinc-800 bg-zinc-900/50 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400'
                      }`}
                    >
                      <span className={`mt-0.5 h-4 w-4 shrink-0 rounded border flex items-center justify-center ${
                        checked ? 'border-current bg-current/20' : 'border-zinc-600'
                      }`}>
                        {checked && (
                          <svg className="h-2.5 w-2.5" viewBox="0 0 10 10" fill="currentColor">
                            <path fillRule="evenodd" d="M8.354 2.146a.5.5 0 0 1 0 .708L4.207 7l-2.56-2.56a.5.5 0 0 1 .707-.707L4.207 5.586l3.44-3.44a.5.5 0 0 1 .707 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </span>
                      <div>
                        <div className="text-sm font-medium leading-tight">{doc.label}</div>
                        <div className="text-xs opacity-70 mt-0.5">{doc.description}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || !title.trim() || !description.trim() || selectedDocs.length === 0}
              className="w-full rounded-lg bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Starting…' : 'Start Building →'}
            </button>
          </form>

          {/* How it works */}
          <div className="mt-12 border-t border-zinc-800 pt-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-5 text-center">
              How it works
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { n: '1', label: 'Fill', sub: 'Answer the questionnaire' },
                { n: '2', label: 'Generate', sub: 'Claude builds your docs' },
                { n: '3', label: 'Paste', sub: 'Hand to your coding AI' },
              ].map(step => (
                <div key={step.n} className="text-center">
                  <div className="mx-auto mb-2 h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-sm font-bold text-indigo-400">
                    {step.n}
                  </div>
                  <div className="text-sm font-medium text-zinc-300">{step.label}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{step.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
