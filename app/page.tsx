'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { DOCUMENTS, ALL_DOC_KEYS } from '@/lib/documents'

export default function LandingPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedDocs, setSelectedDocs] = useState<string[]>(ALL_DOC_KEYS)

  function toggleDoc(key: string) {
    setSelectedDocs(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    )
  }

  async function handleStart(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !description.trim() || selectedDocs.length === 0) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          project_description: description.trim(),
          selected_documents: selectedDocs,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to start session')
      }

      const { id } = await res.json()
      router.push(`/questionnaire?session=${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
        <span className="text-lg font-bold text-white">Probie</span>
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
              Probie
            </h1>
            <p className="text-lg text-zinc-300 leading-relaxed mb-3">
              <span className="text-indigo-400 font-semibold">Turn your idea into context your AI coder can actually use.</span>
            </p>
            <p className="text-sm text-zinc-400 leading-relaxed mb-2">
              Answer 7 plain-English questions. Probie translates them into a structured app schema,
              shows it to you for review, then generates four build documents — engineered to give your
              coding AI enough context to produce a near-complete first draft in a single prompt.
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
                One-line description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="What does it do? Who is it for? What problem does it solve?"
                required
                rows={3}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
              />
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

          {/* Document selection */}
          <div className="mt-8 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3">
              Documents to generate
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DOCUMENTS.map(doc => {
                const selected = selectedDocs.includes(doc.key)
                return (
                  <button
                    key={doc.key}
                    type="button"
                    onClick={() => toggleDoc(doc.key)}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      selected
                        ? 'border-indigo-500 bg-indigo-900/30'
                        : 'border-zinc-800 bg-zinc-900 opacity-50'
                    }`}
                  >
                    <div className={`text-sm font-medium ${selected ? 'text-indigo-200' : 'text-zinc-400'}`}>
                      {doc.label}
                    </div>
                    <div className="text-xs text-zinc-500 mt-0.5">{doc.sub}</div>
                  </button>
                )
              })}
            </div>
            {selectedDocs.length === 0 && (
              <p className="mt-2 text-xs text-red-400">Select at least one document.</p>
            )}
          </div>

          {/* How it works */}
          <div className="mt-10 border-t border-zinc-800 pt-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-5 text-center">
              How it works
            </p>
            <div className="grid grid-cols-4 gap-3">
              {[
                { n: '1', label: 'Answer', sub: '7 plain-English questions' },
                { n: '2', label: 'Review', sub: 'AI-translated app schema' },
                { n: '3', label: 'Confirm', sub: 'Edit anything off' },
                { n: '4', label: 'Paste', sub: 'Hand to your coding AI' },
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
