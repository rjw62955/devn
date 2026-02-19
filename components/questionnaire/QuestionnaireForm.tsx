'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { QUESTIONNAIRE_STEPS, TOTAL_STEPS } from './steps'
import { QuestionStep } from './QuestionStep'
import { StepIndicator } from './StepIndicator'
import { QuestionnaireAnswers } from '@/lib/types'

interface QuestionnaireFormProps {
  sessionId: string
}

// Flatten all step field values into a single flat record,
// then reshape into the QuestionnaireAnswers structure before saving.
type FlatAnswers = Record<string, unknown>

function reshapeAnswers(flat: FlatAnswers): QuestionnaireAnswers {
  return {
    part1: {
      a: {
        what: (flat.p1_a_what as string) || '',
        who: (flat.p1_a_who as string) || '',
        outcome: (flat.p1_a_outcome as string) || '',
      },
      b: {
        mainObject: (flat.p1_b_mainObject as string) || '',
        requiredFields: (flat.p1_b_requiredFields as string[]) || [],
        secondaryObjects: (flat.p1_b_secondaryObjects as string) || '',
      },
      c: {
        actions: (flat.p1_c_actions as string[]) || [],
      },
      d: {
        steps: (flat.p1_d_steps as string[]) || [],
      },
      e: {
        rules: (flat.p1_e_rules as string[]) || [],
      },
      f: {
        exclusions: (flat.p1_f_exclusions as string[]) || [],
      },
    },
    part2: {
      a: {
        platforms: (flat.p2_a_platforms as string[]) || [],
        offlineSupport: (flat.p2_a_offlineSupport as boolean) ?? false,
      },
      b: {
        persistAcrossDevices: (flat.p2_b_persistAcrossDevices as boolean) ?? false,
        authRequired: (flat.p2_b_authRequired as boolean) ?? false,
        externalAPIs: (flat.p2_b_externalAPIs as boolean) ?? false,
        fileUploads: (flat.p2_b_fileUploads as boolean) ?? false,
        notifications: (flat.p2_b_notifications as boolean) ?? false,
      },
      c: {
        structuredData: (flat.p2_c_structuredData as string) || '',
        files: (flat.p2_c_files as string) || '',
        temporaryData: (flat.p2_c_temporaryData as string) || '',
      },
      d: {
        backgroundProcesses: (flat.p2_d_backgroundProcesses as string) || '',
      },
      e: {
        externalIntegrations: (flat.p2_e_externalIntegrations as string) || '',
      },
      f: {
        businessLogicPlacement: (flat.p2_f_businessLogicPlacement as string) || '',
      },
    },
    part3: {
      backendPreference: (flat.p3_backendPreference as string) || '',
      hostingConstraints: (flat.p3_hostingConstraints as string) || '',
      realTimeUpdates: (flat.p3_realTimeUpdates as boolean) ?? false,
      scalabilityConcern: (flat.p3_scalabilityConcern as string) || '',
    },
  }
}

function isStepValid(stepIndex: number, flat: FlatAnswers): boolean {
  const step = QUESTIONNAIRE_STEPS[stepIndex]
  return step.fields
    .filter(f => f.required)
    .every(f => {
      const val = flat[f.key]
      if (val === undefined || val === null) return false
      if (typeof val === 'string') return val.trim().length > 0
      if (Array.isArray(val)) return val.length > 0
      if (typeof val === 'boolean') return true
      return false
    })
}

export function QuestionnaireForm({ sessionId }: QuestionnaireFormProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [flat, setFlat] = useState<FlatAnswers>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const step = QUESTIONNAIRE_STEPS[currentStep]
  const isLast = currentStep === TOTAL_STEPS - 1
  const canAdvance = isStepValid(currentStep, flat)

  const handleChange = useCallback((key: string, value: unknown) => {
    setFlat(prev => ({ ...prev, [key]: value }))
  }, [])

  async function handleNext() {
    if (!canAdvance) return
    if (!isLast) {
      setCurrentStep(s => s + 1)
      return
    }
    // Final step — save and trigger generation
    setSaving(true)
    setError('')

    try {
      const answers = reshapeAnswers(flat)
      const res = await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionnaire_answers: answers, status: 'answers_complete' }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save answers')
      }

      // Kick off generation (fire and forget — results page will poll)
      fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId }),
      })

      router.push(`/session/${sessionId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setSaving(false)
    }
  }

  function handleBack() {
    if (currentStep > 0) setCurrentStep(s => s - 1)
  }

  // Part label for step indicator
  const partLabel =
    currentStep <= 4
      ? 'Part 1 — Build Spec'
      : currentStep <= 8
      ? 'Part 2 — Architecture'
      : 'Part 3 — Technical Decisions'

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-12">
      <StepIndicator
        currentStep={currentStep + 1}
        totalSteps={TOTAL_STEPS}
        stepLabel={partLabel}
      />

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">
        <QuestionStep
          step={step}
          values={flat}
          onChange={handleChange}
        />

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
            disabled={!canAdvance || saving}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? 'Saving…' : isLast ? 'Generate Artifacts →' : 'Next →'}
          </button>
        </div>
      </div>

      {/* Step dots */}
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
