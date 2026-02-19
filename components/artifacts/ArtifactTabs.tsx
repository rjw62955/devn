'use client'

import { useState } from 'react'
import { ArtifactCard } from './ArtifactCard'

interface Artifact {
  key: string
  label: string
  content: string
}

interface ArtifactTabsProps {
  artifacts: Artifact[]
}

export function ArtifactTabs({ artifacts }: ArtifactTabsProps) {
  const [activeTab, setActiveTab] = useState(0)

  const active = artifacts[activeTab]

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 overflow-x-auto pb-px border-b border-zinc-800 mb-6">
        {artifacts.map((artifact, i) => (
          <button
            key={artifact.key}
            type="button"
            onClick={() => setActiveTab(i)}
            className={`shrink-0 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors ${
              i === activeTab
                ? 'bg-zinc-900 border border-b-zinc-900 border-zinc-800 text-white -mb-px'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {artifact.label}
          </button>
        ))}
      </div>

      {/* Active artifact */}
      {active && (
        <ArtifactCard title={active.label} content={active.content} />
      )}
    </div>
  )
}
