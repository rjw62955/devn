'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { QUESTIONNAIRE_STEPS, TOTAL_STEPS } from './steps'
import { QuestionStep } from './QuestionStep'
import { StepIndicator } from './StepIndicator'
import { NarrativeAnswers } from '@/lib/types'

interface QuestionnaireFormProps {
  sessionId: string
}

type FlatAnswers = Record<string, string>

function reshapeAnswers(flat: FlatAnswers): NarrativeAnswers {
  return {
    problem: flat.problem || '',
    users: flat.users || '',
    flow: flat.flow || '',
    data: flat.data || '',
    multi_user: flat.multi_user || '',
    automations: flat.automations || '',
    rules: flat.rules || '',
  }
}

interface ValidationWarning {
  key: string
  label: string
  message: string
}

export function QuestionnaireForm({ sessionId }: QuestionnaireFormProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [flat, setFlat] = useState<FlatAnswers>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [validating, setValidating] = useState(false)
  const [validationWarnings, setValidationWarnings] = useState<ValidationWarning[]>([])

  const step = QUESTIONNAIRE_STEPS[currentStep]
  const isLast = currentStep === TOTAL_STEPS - 1

  const handleChange = useCallback((key: string, value: unknown) => {
    setFlat(prev => ({ ...prev, [key]: value as string }))
  }, [])

  async function handleNext() {
    if (isLast) {
      setSaving(true)
      setError('')

      try {
        const answers = reshapeAnswers(flat)
        const res = await fetch(`/api/sessions/${sessionId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ narrative_answers: answers, status: 'answers_complete' }),
        })

        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error || 'Failed to save answers')
        }

        router.push(`/session/${sessionId}`)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong')
        setSaving(false)
      }
      return
    }

    // Validate current step before advancing
    setValidating(true)
    setValidationWarnings([])

    try {
      const fieldsForValidation = step.fields.map(f => ({
        key: f.key,
        label: f.label,
        answer: flat[f.key] ?? '',
      }))

      const res = await fetch('/api/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepTitle: step.title, fields: fieldsForValidation }),
      })

      if (res.ok) {
        const data = await res.json()
        if (data.warnings && data.warnings.length > 0) {
          setValidationWarnings(data.warnings)
          setValidating(false)
          return
        }
      }
    } catch {
      // Ignore validation errors — proceed normally
    }

    setValidating(false)
    setCurrentStep(s => s + 1)
  }

  function handleContinueAnyway() {
    setValidationWarnings([])
    setCurrentStep(s => s + 1)
  }

  function handleBack() {
    setValidationWarnings([])
    if (currentStep > 0) setCurrentStep(s => s - 1)
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-12">
      <StepIndicator
        currentStep={currentStep + 1}
        totalSteps={TOTAL_STEPS}
        stepLabel={`Question ${currentStep + 1} of ${TOTAL_STEPS}`}
      />

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">
        {currentStep === 0 && (
          <div className="mb-6 rounded-lg border border-zinc-700 bg-zinc-800/50 px-4 py-3">
            <p className="text-sm text-zinc-400">
              <span className="font-medium text-zinc-300">Answer in plain English.</span>{' '}
              No technical knowledge required. The more context you give, the better your documents will be.
            </p>
          </div>
        )}

        <QuestionStep
          step={step}
          values={flat}
          onChange={handleChange}
        />

        {validationWarnings.length > 0 && (
          <div className="mt-6 rounded-lg border border-amber-700/60 bg-amber-900/20 p-4">
            <p className="text-sm font-medium text-amber-300 mb-2">
              A few answers look off — want to review them?
            </p>
            <ul className="space-y-1.5 mb-4">
              {validationWarnings.map(w => (
                <li key={w.key} className="text-sm text-amber-200/80">
                  <span className="font-medium">{w.label}:</span> {w.message}
                </li>
              ))}
            </ul>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setValidationWarnings([])}
                className="rounded-lg border border-amber-700 px-4 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-800/30 transition-colors"
              >
                Fix it
              </button>
              <button
                type="button"
                onClick={handleContinueAnyway}
                className="rounded-lg border border-zinc-600 px-4 py-1.5 text-xs font-medium text-zinc-400 hover:border-zinc-500 hover:text-zinc-300 transition-colors"
              >
                Continue anyway
              </button>
            </div>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

        <div className="mt-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 0}
            className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-300 hover:border-zinc-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            ← Back
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={saving || validating || validationWarnings.length > 0}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? 'Saving…' : validating ? 'Checking…' : isLast ? 'Submit →' : 'Next →'}
          </button>
        </div>
      </div>

      <div className="mt-6 flex justify-center gap-1.5">
        {QUESTIONNAIRE_STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === currentStep
                ? 'w-6 bg-indigo-500'
                : i < currentStep
                ? 'w-1.5 bg-zinc-600'
                : 'w-1.5 bg-zinc-800'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
