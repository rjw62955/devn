'use client'

import { useState } from 'react'
import { StructuredSchema } from '@/lib/types'

interface StructuredSchemaReviewProps {
  schema: StructuredSchema
  onConfirm: (schema: StructuredSchema) => void
  loading?: boolean
}

export function StructuredSchemaReview({ schema, onConfirm, loading }: StructuredSchemaReviewProps) {
  const [edited, setEdited] = useState<StructuredSchema>(schema)

  function setField<K extends keyof StructuredSchema>(key: K, value: StructuredSchema[K]) {
    setEdited(prev => ({ ...prev, [key]: value }))
  }

  function parseLines(text: string): string[] {
    return text.split('\n').map(s => s.trim()).filter(Boolean)
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Review your app structure</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Dev&apos;n translated your answers into this structure. Review it carefully —
          this is what your documents will be generated from. Edit anything that looks wrong.
        </p>
      </div>

      <div className="space-y-6">
        {/* App Summary */}
        <Section title="App Summary">
          <TextareaField
            label="What this app does"
            value={edited.app_summary}
            onChange={v => setField('app_summary', v)}
            rows={3}
          />
          <TextField
            label="Primary user"
            value={edited.target_user}
            onChange={v => setField('target_user', v)}
          />
        </Section>

        {/* Core Objects */}
        <Section title="Core Data Objects">
          <TextareaField
            label="Core objects (one per line)"
            value={edited.core_objects.join('\n')}
            onChange={v => setField('core_objects', parseLines(v))}
            rows={3}
            hint="These are the main 'things' the app stores and manages."
          />
          {edited.core_objects.map(obj => (
            <div key={obj}>
              <TextareaField
                label={`Fields on "${obj}" (one per line)`}
                value={(edited.core_fields[obj] || []).join('\n')}
                onChange={v => setField('core_fields', { ...edited.core_fields, [obj]: parseLines(v) })}
                rows={3}
              />
            </div>
          ))}
          <TextareaField
            label="Secondary objects (one per line, or leave blank)"
            value={edited.secondary_objects.join('\n')}
            onChange={v => setField('secondary_objects', parseLines(v))}
            rows={2}
          />
        </Section>

        {/* Actions & User Flow */}
        <Section title="Actions & User Flow">
          <TextareaField
            label="Actions users can perform (one per line)"
            value={edited.actions.join('\n')}
            onChange={v => setField('actions', parseLines(v))}
            rows={4}
          />
          <TextareaField
            label="User flow steps (one per line, in order)"
            value={edited.user_flow.join('\n')}
            onChange={v => setField('user_flow', parseLines(v))}
            rows={5}
          />
        </Section>

        {/* Business Rules */}
        <Section title="Business Rules">
          <TextareaField
            label="Rules the app must enforce (one per line)"
            value={edited.business_rules.join('\n')}
            onChange={v => setField('business_rules', parseLines(v))}
            rows={4}
            hint="Leave blank if none were specified."
          />
        </Section>

        {/* Automations */}
        <Section title="Automations">
          <TextareaField
            label="Automatic processes (one per line)"
            value={edited.automations.join('\n')}
            onChange={v => setField('automations', parseLines(v))}
            rows={3}
            hint="Things that happen without the user clicking a button. Leave blank if none."
          />
        </Section>

        {/* Technical */}
        <Section title="Technical Details">
          <TextareaField
            label="Data to persist (one per line)"
            value={edited.data_persistence.join('\n')}
            onChange={v => setField('data_persistence', parseLines(v))}
            rows={3}
          />
          <TextareaField
            label="External dependencies (one per line)"
            value={edited.external_dependencies.join('\n')}
            onChange={v => setField('external_dependencies', parseLines(v))}
            rows={2}
            hint="Third-party services, APIs, SDKs. Leave blank if none."
          />
          <TextareaField
            label="Platforms (one per line)"
            value={edited.platforms.join('\n')}
            onChange={v => setField('platforms', parseLines(v))}
            rows={2}
            hint='e.g. "Web", "Mobile (iOS)", "Desktop"'
          />
          <div className="grid grid-cols-2 gap-4">
            <BooleanField
              label="Authentication required?"
              value={edited.authentication_required}
              onChange={v => setField('authentication_required', v)}
            />
            <BooleanField
              label="Real-time required?"
              value={edited.real_time_required}
              onChange={v => setField('real_time_required', v)}
            />
          </div>
          <TextField
            label="Scalability stage"
            value={edited.scalability_stage}
            onChange={v => setField('scalability_stage', v)}
            placeholder='e.g. "not a concern", "future concern", "immediate concern"'
          />
        </Section>
      </div>

      {/* Confirm */}
      <div className="mt-8 rounded-xl border border-indigo-700/50 bg-indigo-900/20 p-5">
        <p className="text-sm text-indigo-200 mb-4">
          <span className="font-semibold">Looks right?</span> Click below to generate your four documents from this structure.
          This is the last step before generation — you won&apos;t be able to edit the schema afterwards.
        </p>
        <button
          type="button"
          onClick={() => onConfirm(edited)}
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Generating documents…' : 'Generate documents →'}
        </button>
      </div>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
      <h2 className="text-base font-semibold text-white mb-4">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-zinc-400 mb-1.5">{label}</label>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
    </div>
  )
}

function TextareaField({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  rows?: number
  hint?: string
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-zinc-400 mb-1.5">{label}</label>
      {hint && <p className="text-xs text-zinc-500 mb-1.5">{hint}</p>}
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
      />
    </div>
  )
}

function BooleanField({
  label,
  value,
  onChange,
}: {
  label: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-zinc-400 mb-1.5">{label}</label>
      <div className="flex gap-2">
        {(['Yes', 'No'] as const).map(opt => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt === 'Yes')}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
              value === (opt === 'Yes')
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-zinc-700 bg-zinc-800 text-zinc-300 hover:border-zinc-500'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  )
}
