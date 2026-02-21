import { StepDefinition } from './QuestionStep'

// ============================================================
// Narrative questionnaire — 7 plain-English questions.
// The user answers these; an AI translates them into the
// structured schema used for document generation.
// ============================================================

export const QUESTIONNAIRE_STEPS: StepDefinition[] = [
  {
    title: 'What problem does it solve?',
    description: "Describe the app in plain terms — what it does and why someone would use it.",
    fields: [
      {
        key: 'problem',
        label: 'What is this app, and what problem does it solve?',
        hint: 'No technical terms needed. Just describe it like you would to a friend.',
        type: 'textarea',
        placeholder: 'e.g. A tool for freelancers to track their time across multiple client projects and generate simple invoices.',
      },
    ],
  },
  {
    title: 'Who is it for?',
    description: "Tell us who will actually use this app.",
    fields: [
      {
        key: 'users',
        label: 'Who is the primary user of this app?',
        hint: 'Be specific. "Everyone" is not a useful answer.',
        type: 'text',
        placeholder: 'e.g. Freelance designers who work with multiple clients at once',
      },
    ],
  },
  {
    title: 'How does it work?',
    description: "Walk us through what actually happens when someone uses the app.",
    fields: [
      {
        key: 'flow',
        label: 'Describe what happens when someone uses the app, from start to finish.',
        hint: 'Walk through the main thing the app does, step by step. Include what the user does and what the app does in response.',
        type: 'textarea',
        placeholder: 'e.g. The user signs in, creates a new project for a client, starts a timer when they begin working, stops it when done, and at the end of the month generates an invoice from all the logged hours.',
      },
    ],
  },
  {
    title: 'What does it need to remember?',
    description: "Describe the information this app stores and keeps track of.",
    fields: [
      {
        key: 'data',
        label: 'What information does the app need to store or remember?',
        hint: 'Think about what data would be lost if you closed the app and came back later.',
        type: 'textarea',
        placeholder: 'e.g. Client names and contact details, projects with hourly rates, individual time entries with start/stop timestamps, generated invoices.',
      },
    ],
  },
  {
    title: 'Who else is involved?',
    description: "Some apps have multiple types of users with different roles.",
    fields: [
      {
        key: 'multi_user',
        label: 'Does more than one person or role interact with this app?',
        hint: 'For example: admins and regular users, buyers and sellers, managers and employees. If it\'s just one person, say so.',
        type: 'textarea',
        placeholder: 'e.g. Just me — this is a solo tool. OR: Freelancers create and manage projects; clients can view and approve invoices via a shared link.',
      },
    ],
  },
  {
    title: 'Does anything happen automatically?',
    description: "Some apps do things without the user actively clicking a button.",
    fields: [
      {
        key: 'automations',
        label: 'Does anything happen automatically — on a schedule, triggered by an event, or in the background?',
        hint: 'Examples: email reminders, automatic status changes, scheduled reports, background syncs. If nothing, say "Nothing — everything is triggered by the user."',
        type: 'textarea',
        placeholder: 'e.g. Nothing automatic. OR: Send a weekly summary email every Monday. Automatically mark invoices as overdue after 30 days.',
      },
    ],
  },
  {
    title: 'Rules and limits',
    description: "Every app has constraints — things it must enforce or things it deliberately won't do.",
    fields: [
      {
        key: 'rules',
        label: 'Are there any rules, constraints, or limitations the app must follow?',
        hint: 'Include hard rules (e.g. "a project must have a client"), things out of scope (e.g. "no team collaboration in v1"), or any technical constraints you know about.',
        type: 'textarea',
        placeholder: 'e.g. Each time entry must belong to a project. Invoices cannot be edited after they\'re sent. No team features in v1 — single user only.',
      },
    ],
  },
]

export const TOTAL_STEPS = QUESTIONNAIRE_STEPS.length
