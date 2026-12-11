// Every word on the site (CLAUDE.md rule 2), copied from DESIGN.md §7, with
// the labels of §6 and, where DESIGN.md says nothing, the reference page
// (design/reference.html). D-0007 applied: the hero drops "delivered in
// weeks" and there is no LinkedIn link.
//
// Guarantees (tests/guarantees/):
// - every string here appears word for word in DESIGN.md or the reference page;
// - every text on a built page is one of these strings (nothing typed in a component).
// Changing a word needs the owner (D-0004, D-0007): change DESIGN.md first.

export const site = {
  name: 'Zenacel Technologies',
  lang: 'en',

  meta: {
    title: 'Zenacel Technologies',
    description:
      'Zenacel is a software studio. We design, build and support custom software for businesses.',
  },

  /** Screen-reader labels (from the reference page). */
  a11y: {
    home: 'Zenacel home',
    logoDrawing: 'The Zenacel logo drawn as lines between points',
  },

  /** Decoration after a line link's label (§6 "Line link"); hidden from screen readers. */
  arrow: '→',

  nav: [
    { label: 'Services', href: '#services' },
    { label: 'Process', href: '#process' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#contact' },
  ],

  hero: {
    intro:
      'Zenacel is a software studio. We design, build and support custom software for businesses.',
    statement: 'Software built around your business.',
    link: { label: 'Start a project', href: '#contact' },
  },

  what: {
    label: 'What',
    lead: 'We build web applications, internal tools, AI agents and automations for companies that have outgrown spreadsheets and off-the-shelf software.',
    sub: 'The name comes from zenith and acceleration: excellent work, delivered quickly.',
  },

  services: {
    label: 'Services',
    items: [
      {
        number: '01',
        name: 'Custom software',
        text: 'Web apps, customer portals and internal tools, built for your team and your process.',
      },
      {
        number: '02',
        name: 'AI agents',
        text: 'Assistants that read documents, answer questions and complete tasks. A person approves anything important.',
      },
      {
        number: '03',
        name: 'Automation',
        text: 'Your CRM, ERP, email and spreadsheets connected, so data moves without manual work.',
      },
      {
        number: '04',
        name: 'Support',
        text: 'Monitoring, fixes and improvements after launch.',
      },
    ],
  },

  why: {
    label: 'Why',
    items: [
      {
        number: '01',
        word: 'Fast',
        text: 'You see a working first version within weeks. After that, we release small updates every week instead of one big launch at the end.',
      },
      {
        number: '02',
        word: 'Reliable',
        text: 'Every change is tested before it is released. After launch we monitor your software and fix problems before your users notice them.',
      },
      {
        number: '03',
        word: 'Yours',
        text: 'You own all the source code, and it runs in your own accounts. You can take it anywhere, at any time.',
      },
    ],
  },

  process: {
    label: 'Process',
    items: [
      { number: '01', title: 'Call', text: 'We learn about your business and the problem.' },
      {
        number: '02',
        title: 'Plan',
        text: 'You get the scope, timeline and a fixed price in writing.',
      },
      { number: '03', title: 'Build', text: 'You see working software every week.' },
      {
        number: '04',
        title: 'Support',
        text: 'We launch it, train your team and keep it running.',
      },
    ],
  },

  // The Work section stays hidden until real projects exist (DESIGN.md §6, §9).

  faq: {
    label: 'FAQ',
    /** The "+" at the right of each question (§6 "FAQ"); hidden from screen readers. */
    marker: '+',
    items: [
      {
        question: 'How much does a project cost?',
        answer: 'It depends on the scope. After the first call we send a fixed price in writing.',
      },
      {
        question: 'How long does it take?',
        answer:
          'Most projects have a working first version within a few weeks. We agree the full timeline before we start.',
      },
      {
        question: 'Can you work with our existing systems?',
        answer:
          'Yes. Most of our work connects to tools you already use, such as your CRM, ERP, email and spreadsheets.',
      },
      {
        question: 'What happens after launch?',
        answer:
          'We offer monthly support that covers monitoring, fixes and improvements. You can also take the code to another team at any time.',
      },
    ],
  },

  contact: {
    label: 'Contact',
    /** Placeholder until Q-0001 is answered (DESIGN.md §9). */
    email: 'hello@zenacel.com',
    form: {
      name: 'Name',
      email: 'Email',
      need: 'What do you need?',
      send: 'Send',
      privacyLink: { label: 'How we use your details', href: '/privacy' },
      /** Name empty or email not valid (reference page, DESIGN.md §7). */
      invalid: 'Please add your name and a valid email.',
      /** Until T-11 sends mail; the owner chose this wording (2026-12-11). Change it with T-11 and Q-0001. */
      notConnected: 'The form is not connected yet. Please email us at hello@zenacel.com.',
    },
  },

  footer: {
    contactHeading: 'Contact',
    navHeading: 'Navigate',
    nav: [
      { label: 'Services', href: '#services' },
      { label: 'Process', href: '#process' },
      { label: 'FAQ', href: '#faq' },
    ],
    legal: '© 2026 Zenacel Technologies',
    privacy: { label: 'Privacy', href: '/privacy' },
  },
} as const;
