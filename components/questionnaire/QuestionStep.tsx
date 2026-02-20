'use client'

export type FieldType =
  | 'text'
  | 'textarea'
  | 'tag-list'       // comma-separated → string[]
  | 'step-list'      // numbered steps → string[]
  | 'boolean'
  | 'checkbox-group' // multiple select from fixed options → string[]

export interface QuestionField {
  key: string
  label: string
  hint?: string
  type: FieldType
  required?: boolean
  options?: string[]       // for checkbox-group
  placeholder?: string
  maxItems?: number
}

export interface StepDefinition {
  title: string
  description: string
  documents?: string[]
  fields: QuestionField[]
}

interface QuestionStepProps {
  step: StepDefinition
  values: Record<string, unknown>
  onChange: (key: string, value: unknown) => void
}

export function QuestionStep({ step, values, onChange }: QuestionStepProps) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-white">{step.title}</h2>
        {step.description && (
          <p className="mt-1.5 text-sm text-zinc-400">{step.description}</p>
        )}
      </div>

      <div className="space-y-6">
        {step.fields.map(field => (
          <FieldRenderer
            key={field.key}
            field={field}
            value={values[field.key]}
            onChange={val => onChange(field.key, val)}
          />
        ))}
      </div>
    </div>
  )
}

// ============================================================
// Field renderers
// ============================================================

interface FieldRendererProps {
  field: QuestionField
  value: unknown
  onChange: (val: unknown) => void
}

function FieldRenderer({ field, value, onChange }: FieldRendererProps) {
  const inputClass =
    'w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'

  switch (field.type) {
    case 'text':
      return (
        <FieldWrapper field={field}>
          <input
            type="text"
            value={(value as string) || ''}
            onChange={e => onChange(e.target.value)}
            placeholder={field.placeholder}
            className={inputClass}
          />
        </FieldWrapper>
      )

    case 'textarea':
      return (
        <FieldWrapper field={field}>
          <textarea
            value={(value as string) || ''}
            onChange={e => onChange(e.target.value)}
            placeholder={field.placeholder}
            rows={3}
            className={`${inputClass} resize-none`}
          />
        </FieldWrapper>
      )

    case 'boolean':
      return (
        <FieldWrapper field={field}>
          <div className="flex gap-3">
            {(['Yes', 'No'] as const).map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => onChange(opt === 'Yes')}
                className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                  value === (opt === 'Yes')
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </FieldWrapper>
      )

    case 'checkbox-group':
      return (
        <FieldWrapper field={field}>
          <div className="flex flex-wrap gap-2">
            {(field.options || []).map(opt => {
              const selected = ((value as string[]) || []).includes(opt)
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    const current = (value as string[]) || []
                    onChange(
                      selected ? current.filter(v => v !== opt) : [...current, opt]
                    )
                  }}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                    selected
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500'
                  }`}
                >
                  {opt}
                </button>
              )
            })}
          </div>
        </FieldWrapper>
      )

    case 'tag-list':
      return (
        <TagListField
          field={field}
          value={(value as string[]) || []}
          onChange={onChange}
        />
      )

    case 'step-list':
      return (
        <StepListField
          field={field}
          value={(value as string[]) || []}
          onChange={onChange}
        />
      )

    default:
      return null
  }
}

// ============================================================
// Tag list (comma-separated items → string[])
// ============================================================

function TagListField({
  field,
  value,
  onChange,
}: {
  field: QuestionField
  value: string[]
  onChange: (val: unknown) => void
}) {
  const inputClass =
    'w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const input = e.currentTarget
      const text = input.value.trim()
      if (text && (!field.maxItems || value.length < field.maxItems)) {
        onChange([...value, text])
        input.value = ''
      }
    }
  }

  function removeTag(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }

  return (
    <FieldWrapper field={field}>
      <div className="space-y-2">
        {value.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {value.map((tag, i) => (
              <span
                key={i}
                className="flex items-center gap-1 rounded-full bg-indigo-900/50 border border-indigo-700 px-3 py-1 text-sm text-indigo-200"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(i)}
                  className="ml-1 text-indigo-400 hover:text-white"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        {(!field.maxItems || value.length < field.maxItems) && (
          <input
            type="text"
            onKeyDown={handleKeyDown}
            placeholder={field.placeholder || 'Type and press Enter to add'}
            className={inputClass}
          />
        )}
        <p className="text-xs text-zinc-500">Press Enter or comma to add each item.</p>
      </div>
    </FieldWrapper>
  )
}

// ============================================================
// Step list (numbered steps → string[])
// ============================================================

function StepListField({
  field,
  value,
  onChange,
}: {
  field: QuestionField
  value: string[]
  onChange: (val: unknown) => void
}) {
  const inputClass =
    'flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm'

  function updateStep(index: number, text: string) {
    const updated = [...value]
    updated[index] = text
    onChange(updated)
  }

  function addStep() {
    onChange([...value, ''])
  }

  function removeStep(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>, index: number) {
    if (e.key === 'Enter') {
      e.preventDefault()
      // Add a new step after the current one
      const newSteps = [...value]
      newSteps.splice(index + 1, 0, '')
      onChange(newSteps)
      // Focus the new input on next render
      setTimeout(() => {
        const inputs = document.querySelectorAll<HTMLInputElement>('[data-step-input]')
        inputs[index + 1]?.focus()
      }, 0)
    }
  }

  return (
    <FieldWrapper field={field}>
      <div className="space-y-2">
        {value.map((step, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-6 text-center text-sm text-zinc-500 shrink-0">{i + 1}.</span>
            <input
              type="text"
              data-step-input
              value={step}
              onChange={e => updateStep(i, e.target.value)}
              onKeyDown={e => handleKeyDown(e, i)}
              placeholder={`Step ${i + 1}`}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => removeStep(i)}
              className="text-zinc-600 hover:text-zinc-300 text-lg leading-none"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addStep}
          className="mt-1 text-sm text-indigo-400 hover:text-indigo-300"
        >
          + Add step
        </button>
        <p className="text-xs text-zinc-500">Press Enter to add the next step.</p>
      </div>
    </FieldWrapper>
  )
}

// ============================================================
// Shared field wrapper
// ============================================================

function FieldWrapper({
  field,
  children,
}: {
  field: QuestionField
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-300 mb-1.5">
        {field.label}
      </label>
      {field.hint && <p className="mb-2 text-xs text-zinc-500">{field.hint}</p>}
      {children}
    </div>
  )
}
