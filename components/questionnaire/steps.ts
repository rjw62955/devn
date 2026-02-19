import { StepDefinition } from './QuestionStep'

// ============================================================
// All questionnaire steps, in order.
// Maps directly to the three-part questionnaire document.
// ============================================================

export const QUESTIONNAIRE_STEPS: StepDefinition[] = [
  // ──────────────────────────────────────────────────────────
  // PART 1 — Build Spec
  // ──────────────────────────────────────────────────────────
  {
    title: 'Part 1 of 3 — Define Your App',
    description: "Let's start with what your app is and who it's for.",
    fields: [
      {
        key: 'p1_a_what',
        label: 'What is this app?',
        hint: 'Describe the type of app in a few words. Example: "a task manager", "a budget tracker"',
        type: 'text',
        required: true,
        placeholder: 'a task manager',
      },
      {
        key: 'p1_a_who',
        label: 'Who is it for?',
        hint: 'Your target user. Example: "freelancers", "small teams", "students"',
        type: 'text',
        required: true,
        placeholder: 'freelancers',
      },
      {
        key: 'p1_a_outcome',
        label: 'What core outcome does it produce?',
        hint: 'What can the user do or achieve? Example: "track time across projects", "split bills with friends"',
        type: 'text',
        required: true,
        placeholder: 'track time across projects',
      },
    ],
  },
  {
    title: 'Core Object',
    description: 'Every app revolves around one main "thing". Define it here.',
    fields: [
      {
        key: 'p1_b_mainObject',
        label: 'What is the main object this app revolves around?',
        hint: 'A single noun. Example: Task, Invoice, Entry, Trip, Report',
        type: 'text',
        required: true,
        placeholder: 'Task',
      },
      {
        key: 'p1_b_requiredFields',
        label: 'What fields must this object have?',
        hint: 'Required fields only. Press Enter after each one.',
        type: 'tag-list',
        required: true,
        placeholder: 'e.g. title, due_date, status',
        maxItems: 10,
      },
      {
        key: 'p1_b_secondaryObjects',
        label: 'Are there any secondary objects?',
        hint: 'Optional. Example: "User, Project". Leave blank if none.',
        type: 'text',
        placeholder: 'e.g. User, Project (or leave blank)',
      },
    ],
  },
  {
    title: 'Required Actions',
    description: 'List the 3–5 essential things users must be able to do.',
    fields: [
      {
        key: 'p1_c_actions',
        label: 'Required actions (max 5)',
        hint: 'Examples: "Create task", "Edit task", "Mark complete", "Delete task". Press Enter after each.',
        type: 'tag-list',
        required: true,
        placeholder: 'e.g. Create task',
        maxItems: 5,
      },
    ],
  },
  {
    title: 'Main Flow',
    description: 'Describe the happy path — the most important use case, step by step.',
    fields: [
      {
        key: 'p1_d_steps',
        label: 'Main flow steps',
        hint: 'Start with the user opening the app. End with the core outcome achieved.',
        type: 'step-list',
        required: true,
      },
    ],
  },
  {
    title: 'Rules & Boundaries',
    description: "Lock in what's critical and what's out of scope for v1.",
    fields: [
      {
        key: 'p1_e_rules',
        label: 'Critical rules',
        hint: 'Hard constraints only. Examples: "Title cannot be blank", "Task must belong to a user". Press Enter after each.',
        type: 'tag-list',
        required: true,
        placeholder: 'e.g. Title cannot be blank',
      },
      {
        key: 'p1_f_exclusions',
        label: 'Explicitly out of scope (v1)',
        hint: '3–5 things you are deliberately NOT building. Press Enter after each.',
        type: 'tag-list',
        required: true,
        placeholder: 'e.g. No team collaboration',
        maxItems: 5,
      },
    ],
  },

  // ──────────────────────────────────────────────────────────
  // PART 2 — Architecture Discovery
  // ──────────────────────────────────────────────────────────
  {
    title: 'Part 2 of 3 — Where Does It Run?',
    description: 'Tell us about the platform and infrastructure your app needs.',
    fields: [
      {
        key: 'p2_a_platforms',
        label: 'Where does the app run?',
        hint: 'Select all that apply.',
        type: 'checkbox-group',
        required: true,
        options: ['Web', 'Mobile (iOS)', 'Mobile (Android)', 'Desktop'],
      },
      {
        key: 'p2_a_offlineSupport',
        label: 'Does it need offline support?',
        type: 'boolean',
        required: true,
      },
    ],
  },
  {
    title: 'Backend Requirements',
    description: 'Determine what your backend needs to handle.',
    fields: [
      {
        key: 'p2_b_persistAcrossDevices',
        label: 'Does data need to persist across devices?',
        type: 'boolean',
        required: true,
      },
      {
        key: 'p2_b_authRequired',
        label: 'Is authentication required?',
        type: 'boolean',
        required: true,
      },
      {
        key: 'p2_b_externalAPIs',
        label: 'Are external APIs involved?',
        type: 'boolean',
        required: true,
      },
      {
        key: 'p2_b_fileUploads',
        label: 'Does the app handle file uploads?',
        type: 'boolean',
        required: true,
      },
      {
        key: 'p2_b_notifications',
        label: 'Are notifications required?',
        type: 'boolean',
        required: true,
      },
    ],
  },
  {
    title: 'Data Categories',
    description: 'Describe where your data lives.',
    fields: [
      {
        key: 'p2_c_structuredData',
        label: 'What structured data must persist long-term?',
        hint: 'Example: "User profiles, tasks, invoices"',
        type: 'textarea',
        required: true,
        placeholder: 'e.g. User profiles, tasks, project records',
      },
      {
        key: 'p2_c_files',
        label: 'Are there files (images, PDFs, etc.)?',
        hint: 'Describe what files, or write "None"',
        type: 'text',
        required: true,
        placeholder: 'e.g. None, or: profile images, generated PDFs',
      },
      {
        key: 'p2_c_temporaryData',
        label: 'Is there temporary or derived data?',
        hint: 'Example: "API responses cached briefly", "Computed totals". Write "None" if not applicable.',
        type: 'text',
        required: true,
        placeholder: 'e.g. None, or: cached API responses',
      },
    ],
  },
  {
    title: 'Background Processes & Integrations',
    description: 'Does anything run automatically or connect to outside services?',
    fields: [
      {
        key: 'p2_d_backgroundProcesses',
        label: 'Does anything happen automatically without user interaction?',
        hint: 'Examples: scheduled reminders, periodic sync, timed jobs. Write "None" if not applicable.',
        type: 'textarea',
        placeholder: 'e.g. None, or: daily reminder emails at 9am',
      },
      {
        key: 'p2_e_externalIntegrations',
        label: 'What external systems does this app depend on?',
        hint: 'Examples: payment providers, mapping APIs, AI services. Write "None" if not applicable.',
        type: 'textarea',
        placeholder: 'e.g. None, or: Stripe for payments, OpenAI for summarization',
      },
      {
        key: 'p2_f_businessLogicPlacement',
        label: 'Where should calculations and business rules live?',
        hint: 'Frontend, Backend, or Mixed? If unsure, say "Unsure".',
        type: 'text',
        required: true,
        placeholder: 'e.g. Backend, or: Mixed, or: Unsure',
      },
    ],
  },

  // ──────────────────────────────────────────────────────────
  // PART 3 — Technical Decision Anchors
  // ──────────────────────────────────────────────────────────
  {
    title: 'Part 3 of 3 — Technical Decisions',
    description: "These answers lock in your stack. Answer honestly — there's no wrong answer.",
    fields: [
      {
        key: 'p3_backendPreference',
        label: 'Do you prefer a managed backend or a custom server?',
        hint: 'Managed = Supabase, Firebase, etc. Custom = Express, FastAPI, etc.',
        type: 'text',
        required: true,
        placeholder: 'e.g. Managed (Supabase), or: Custom (Node/Express), or: No preference',
      },
      {
        key: 'p3_hostingConstraints',
        label: 'Do you have any hosting constraints?',
        hint: 'Example: "Must be on AWS", "Vercel preferred", "No paid services". Write "None" if open.',
        type: 'text',
        required: true,
        placeholder: 'e.g. None, or: Vercel only, or: Must be self-hosted',
      },
      {
        key: 'p3_realTimeUpdates',
        label: 'Does the app need real-time updates?',
        hint: 'Example: live chat, collaborative editing, live dashboards.',
        type: 'boolean',
        required: true,
      },
      {
        key: 'p3_scalabilityConcern',
        label: 'Is scalability a concern right now or later?',
        type: 'text',
        required: true,
        placeholder: 'e.g. Later — v1 is just for me, or: Now — expecting high traffic',
      },
    ],
  },
]

export const TOTAL_STEPS = QUESTIONNAIRE_STEPS.length
