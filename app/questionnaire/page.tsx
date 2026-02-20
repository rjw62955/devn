import { QuestionnaireForm } from '@/components/questionnaire/QuestionnaireForm'
import { redirect } from 'next/navigation'

interface PageProps {
  searchParams: Promise<{ session?: string; docs?: string }>
}

export default async function QuestionnairePage({ searchParams }: PageProps) {
  const { session, docs } = await searchParams

  if (!session) {
    redirect('/')
  }

  const selectedDocuments = docs
    ? docs.split(',').map(d => decodeURIComponent(d.trim())).filter(Boolean)
    : undefined

  return (
    <main className="min-h-screen">
      {/* Header */}
      <div className="border-b border-zinc-800 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <span className="text-lg font-bold text-white">Dev&apos;n</span>
          <span className="text-xs text-zinc-500">Answer each question to unlock your build artifacts</span>
        </div>
      </div>

      <QuestionnaireForm sessionId={session} selectedDocuments={selectedDocuments} />
    </main>
  )
}
