import Link from 'next/link'

export default function HelpPage() {
  return (
    <main className="min-h-screen">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
        <Link href="/" className="text-lg font-bold text-white hover:text-zinc-300 transition-colors">
          Probie
        </Link>
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          ← Back to start
        </Link>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-14 space-y-14">

        {/* What Probie is */}
        <section>
          <h1 className="text-3xl font-bold text-white mb-4">How Probie works</h1>
          <p className="text-zinc-300 leading-relaxed mb-3">
            Probie is a <span className="text-indigo-400 font-medium">context engineering tool</span> for vibe coders — people who build apps by describing what they want to an AI coding assistant.
          </p>
          <p className="text-zinc-400 leading-relaxed mb-3">
            The problem: AI coders need context. If you just say &ldquo;build me a task manager&rdquo; you&apos;ll get a generic app that misses your actual requirements. Probie forces you to think through the details upfront and packages them into structured documents that give your AI the best possible shot at getting it right in one prompt.
          </p>
          <p className="text-zinc-500 italic text-sm">
            Probie is not a chatbot, not a coding assistant, and it will not write any code for you. It produces context documents — that&apos;s it.
          </p>
        </section>

        {/* The four documents */}
        <section>
          <h2 className="text-xl font-bold text-white mb-5">The four documents</h2>
          <div className="space-y-4">
            {[
              {
                label: 'Initiation Prompt',
                color: 'text-indigo-400',
                border: 'border-indigo-800/50',
                bg: 'bg-indigo-900/10',
                desc: 'The one-shot prompt. Paste this into your AI coding tool first. It combines your PRD, Technical Spec, and Task List into a single high-context instruction designed to produce a near-complete first draft.',
              },
              {
                label: 'PRD',
                color: 'text-violet-400',
                border: 'border-violet-800/50',
                bg: 'bg-violet-900/10',
                desc: 'Product Requirements Document. Defines what your app is: core objects, required actions, main user flow, and explicit scope boundaries.',
              },
              {
                label: 'Technical Spec',
                color: 'text-teal-400',
                border: 'border-teal-800/50',
                bg: 'bg-teal-900/10',
                desc: 'Locks in your data model, authentication approach, integrations, real-time needs, and scalability posture. Prevents your AI from making arbitrary tech choices.',
              },
              {
                label: 'Task List',
                color: 'text-sky-400',
                border: 'border-sky-800/50',
                bg: 'bg-sky-900/10',
                desc: 'An ordered, dependency-aware list of build tasks. Gives your AI a structured sequence to follow so it doesn\'t skip steps or build in the wrong order.',
              },
            ].map(doc => (
              <div key={doc.label} className={`rounded-lg border ${doc.border} ${doc.bg} px-5 py-4`}>
                <h3 className={`text-sm font-semibold ${doc.color} mb-1.5`}>{doc.label}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{doc.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How to use the output */}
        <section>
          <h2 className="text-xl font-bold text-white mb-4">How to use the output</h2>
          <ol className="space-y-4">
            {[
              {
                n: '1',
                title: 'Start with the Initiation Prompt',
                body: 'Open your AI coding tool (Cursor, Claude, Copilot, etc.) and paste the Initiation Prompt as your first message. This is the highest-context document and is designed to produce a near-complete first draft.',
              },
              {
                n: '2',
                title: 'Share the other three as supporting context',
                body: 'The PRD, Technical Spec, and Task List can be attached as context documents or pasted in follow-up messages if your AI asks for clarification.',
              },
              {
                n: '3',
                title: 'Iterate from a strong baseline',
                body: 'The goal is an ~80% complete app in one shot — not perfection. From there you refine with your AI in the normal vibe-coding loop.',
              },
            ].map(step => (
              <li key={step.n} className="flex gap-4">
                <span className="shrink-0 h-7 w-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-sm font-bold text-indigo-400">
                  {step.n}
                </span>
                <div>
                  <div className="text-sm font-semibold text-zinc-200 mb-1">{step.title}</div>
                  <div className="text-sm text-zinc-400 leading-relaxed">{step.body}</div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Filling out the questionnaire */}
        <section>
          <h2 className="text-xl font-bold text-white mb-4">Filling out the questionnaire</h2>
          <ul className="space-y-3">
            {[
              'Answer in plain English — no technical knowledge required.',
              'Be specific. "A task manager for freelancers who bill hourly" is better than "a task app".',
              'Blanks are fine. The more detail you give, the better your documents — but a vague answer won\'t break anything.',
              'If an answer gets flagged, you\'ll see a warning. You can fix it or continue anyway — it\'s non-blocking.',
              'After answering, Probie translates your answers into a structured schema. You can review and edit it before generating.',
            ].map((tip, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-zinc-400">
                <span className="mt-0.5 text-indigo-500 shrink-0">✦</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="text-xl font-bold text-white mb-5">FAQ</h2>
          <div className="space-y-5">
            {[
              {
                q: 'What is the review step?',
                a: 'After you answer the 7 questions, Probie uses AI to translate your plain-English answers into a structured app schema. You\'ll see that schema before anything is generated — you can edit any field that looks wrong, then confirm to generate your four documents.',
              },
              {
                q: 'Can I re-generate?',
                a: 'Not yet — generation runs once per session. If you want a different result, start a new session from the landing page.',
              },
              {
                q: 'Will this work with any AI coding tool?',
                a: 'Yes. The output is plain text/markdown designed to be pasted into any AI tool: Cursor, Claude Projects, Copilot, ChatGPT, or anything else.',
              },
              {
                q: 'Are my answers stored?',
                a: 'Yes — your session is saved and you can return to the results page via its URL at any time. Probie uses Supabase for storage.',
              },
            ].map(({ q, a }) => (
              <div key={q}>
                <dt className="text-sm font-semibold text-zinc-200 mb-1">{q}</dt>
                <dd className="text-sm text-zinc-400 leading-relaxed">{a}</dd>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="pt-4 border-t border-zinc-800 text-center">
          <Link
            href="/"
            className="inline-block rounded-lg bg-indigo-600 px-8 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            Start Building →
          </Link>
        </div>
      </div>
    </main>
  )
}
