'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LandingPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
      router.push(`/questionnaire?session=${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl">
        {/* Logo / wordmark */}
        <div className="mb-10 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-white">Dev&apos;n</h1>
          <p className="mt-3 text-zinc-400 text-lg">
            Turn your idea into four professional build documents — ready for your coding AI.
          </p>
        </div>

        {/* Start form */}
        <form onSubmit={handleStart} className="space-y-5">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-zinc-300 mb-1.5">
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
            <label htmlFor="description" className="block text-sm font-medium text-zinc-300 mb-1.5">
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

          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !title.trim() || !description.trim()}
            className="w-full rounded-lg bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Starting…' : 'Start Building →'}
          </button>
        </form>

        {/* What you'll get */}
        <div className="mt-12 border-t border-zinc-800 pt-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-4">
            You&apos;ll receive four artifacts
          </p>
          <ul className="space-y-2 text-sm text-zinc-400">
            {[
              'Build Spec — scope, objects, actions, flow',
              'Architecture Discovery Sheet — platform, data, integrations',
              'Technical Design Summary — your stack decision',
              'Implementation Prompt — ready to paste into your coding AI',
            ].map(item => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-0.5 text-indigo-500">✦</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
