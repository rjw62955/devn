'use client'

import { CopyButton } from './CopyButton'

interface ArtifactCardProps {
  title: string
  content: string
}

export function ArtifactCard({ title, content }: ArtifactCardProps) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
      {/* Card header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
        <h3 className="text-sm font-semibold text-zinc-200">{title}</h3>
        <CopyButton text={content} />
      </div>

      {/* Content */}
      <div className="px-5 py-5">
        <pre className="whitespace-pre-wrap font-mono text-sm text-zinc-300 leading-relaxed">
          {content}
        </pre>
      </div>
    </div>
  )
}
