'use client'

import { useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { QUESTIONNAIRE_STEPS } from './steps'
import { QuestionStep } from './QuestionStep'
import { StepIndicator } from './StepIndicator'
import { QuestionnaireAnswers } from '@/lib/types'

interface QuestionnaireFormProps {
  sessionId: string
  selectedDocuments?: string[]
}

// Flatten all step field values into a single flat record,
// then reshape into the QuestionnaireAnswers structure before saving.
type FlatAnswers = Record<string, unknown>

function reshapeAnswers(flat: FlatAnswers): QuestionnaireAnswers {
  // Helper: tag-list fields that feed into string-typed answer keys get joined
  function joinTags(key: string): string {
    const val = flat[key]
    if (Array.isArray(val)) return val.join(', ')
    return (val as string) || ''
  }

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
        secondaryObjects: joinTags('p1_b_secondaryObjects'),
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
        structuredData: joinTags('p2_c_structuredData'),
        files: (flat.p2_c_files as string) || '',
        temporaryData: (flat.p2_c_temporaryData as string) || '',
      },
      d: {
        backgroundProcesses: (flat.p2_d_backgroundProcesses as string) || '',
      },
      e: {
        externalIntegrations: joinTags('p2_e_externalIntegrations'),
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

const ALL_DOCS = ['Build Spec', 'Architecture Discovery Sheet', 'Technical Design Summary', 'Implementation Prompt']

interface ValidationWarning {
  key: string
  label: string
  message: string
}

export function QuestionnaireForm({ sessionId, selectedDocuments }: QuestionnaireFormProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [flat, setFlat] = useState<FlatAnswers>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [validating, setValidating] = useState(false)
  const [validationWarnings, setValidationWarnings] = useState<ValidationWarning[]>([])

  // Filter steps based on selected documents.
  // If Implementation Prompt is selected (or no selection), include all steps.
  const activeDocs = selectedDocuments && selectedDocuments.length > 0 ? selectedDocuments : ALL_DOCS
  const includeAll = activeDocs.includes('Implementation Prompt')

  const activeSteps = useMemo(() => {
    if (includeAll) return QUESTIONNAIRE_STEPS
    return QUESTIONNAIRE_STEPS.filter(step =>
      step.documents?.some(doc => activeDocs.includes(doc))
    )
  }, [activeDocs, includeAll])

  const totalActiveSteps = activeSteps.length
  const step = activeSteps[currentStep]
  const isLast = currentStep === totalActiveSteps - 1

  const handleChange = useCallback((key: string, value: unknown) => {
    setFlat(prev => ({ ...prev, [key]: value }))
  }, [])

  async function handleNext() {
    if (isLast) {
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

        router.push(`/session/${sessionId}`)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong')
        setSaving(false)
      }
      return
    }

    // Validate current step answers before advancing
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
          return // Show warnings — don't advance yet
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

  // Part label for step indicator — derived from active step's documents
  const partLabel = (() => {
    const docs = step.documents || []
    if (docs.includes('Build Spec')) return 'Part 1 — Build Spec'
    if (docs.includes('Architecture Discovery Sheet')) return 'Part 2 — Architecture'
    if (docs.includes('Technical Design Summary')) return 'Part 3 — Technical Decisions'
    return step.title
  })()

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-12">
      <StepIndicator
        currentStep={currentStep + 1}
        totalSteps={totalActiveSteps}
        stepLabel={partLabel}
      />

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">
        {/* Upfront notice — shown only on step 0 */}
        {currentStep === 0 && (
          <div className="mb-6 rounded-lg border border-zinc-700 bg-zinc-800/50 px-4 py-3">
            <p className="text-sm text-zinc-400">
              <span className="font-medium text-zinc-300">Answer what you can.</span>{' '}
              Blanks and &ldquo;I don&apos;t know&rdquo; are fine — the more detail you provide, the better your documents.
              Confused or off-topic answers will get flagged so you can fix them.
            </p>
          </div>
        )}

        <QuestionStep
          step={step}
          values={flat}
          onChange={handleChange}
        />

        {/* Validation warnings */}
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
            {saving ? 'Saving…' : validating ? 'Checking…' : isLast ? 'Generate Artifacts →' : 'Next →'}
          </button>
        </div>
      </div>

      {/* Step dots */}
      <div className="mt-6 flex justify-center gap-1.5">
        {activeSteps.map((_, i) => (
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
