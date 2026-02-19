interface StepIndicatorProps {
  currentStep: number
  totalSteps: number
  stepLabel: string
}

export function StepIndicator({ currentStep, totalSteps, stepLabel }: StepIndicatorProps) {
  const percent = Math.round((currentStep / totalSteps) * 100)

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-zinc-400">{stepLabel}</span>
        <span className="text-sm text-zinc-500">
          {currentStep} / {totalSteps}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-zinc-800">
        <div
          className="h-1.5 rounded-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
