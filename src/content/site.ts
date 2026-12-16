// Every word on the site (CLAUDE.md rule 2), copied from DESIGN.md §7, with
// the labels of §6 and, where DESIGN.md says nothing, the reference page
// (design/reference.html). D-0007 applied: the hero drops "delivered in
// weeks" and there is no LinkedIn link.
//
// Guarantees (tests/guarantees/):
// - every string here appears word for word in DESIGN.md or the reference page;
// - every text on a built page is one of these strings (nothing typed in a component).
// Changing a word needs the owner (D-0004, D-0007): change DESIGN.md first.
import { countries } from './countries.ts';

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
    /** Hidden until mail for zenacel.com is set up (owner, 2026-12-16, D-0009): the form is the way to reach us. */
    showEmail: false,
    form: {
      name: 'Name',
      email: 'Email',
      /** Required, with a country code and its flag (owner, 2026-12-16). */
      phone: 'Phone',
      /** The country-code list's name for screen readers. */
      countryCode: 'Country code',
      /** Option labels, e.g. "India (+91)" (generated: design/make-countries.mjs, DESIGN.md §12). */
      countries: countries.map((c) => c.label),
      need: 'What do you need?',
      send: 'Send',
      privacyLink: { label: 'How we use your details', href: '/privacy' },
      /** Name empty or email not valid (reference page, DESIGN.md §7). */
      invalid: 'Please add your name and a valid email.',
      /** The phone does not fit the chosen country (e.g. not 10 digits for India). */
      invalidPhone: 'Please add a valid phone number for the country you chose.',
      /** Until the keys and the inbox are saved in Cloudflare (T-11); email address removed with D-0009. */
      notConnected: 'The form is not connected yet. Please try again in a few days.',
      /** T-11, approved by the owner (Q-0003, 2026-12-15): while sending, after sending, when sending fails. */
      sending: 'Sending your message...',
      sent: 'Thank you. Your message has been sent, and we will reply by email.',
      failed: 'Your message could not be sent. Please try again in a few minutes.',
      /** Shown only to browsers without JavaScript: the spam check needs it (D-0009). */
      noScript: 'Sending this form needs JavaScript turned on in your browser.',
    },
  },

  /** The /privacy page (DESIGN.md §7). Approved by the owner (Q-0002, 2026-12-15). */
  privacy: {
    metaTitle: 'Privacy | Zenacel Technologies',
    description: 'How Zenacel Technologies uses the details you send through the contact form.',
    heading: 'Privacy',
    rows: [
      {
        id: 'collect',
        label: 'What we collect',
        paragraphs: [
          'When you use the contact form, we collect your name, your email address, your phone number and the message you write about what you need. We collect nothing else through the form.',
        ],
      },
      {
        id: 'why',
        label: 'Why we collect it',
        paragraphs: [
          'We use these details only to reply to you and to talk with you about your project. We do not use them for anything else and we do not send marketing email.',
          'By pressing Send, you agree to us using your details in this way.',
        ],
      },
      {
        id: 'who',
        label: 'Who sees it',
        paragraphs: [
          'Your message reaches us by email. Cloudflare Turnstile checks that a person, not a program, sent the form; to do this it looks at technical details of your browser and your IP address. Resend delivers the email to us. We do not sell your details or share them with anyone else.',
        ],
      },
      {
        id: 'keep',
        label: 'How long we keep it',
        paragraphs: [
          'We keep your name, email and message for 12 months after our last message to you. Then we delete them.',
        ],
      },
      {
        id: 'visits',
        label: 'Visitor counts',
        paragraphs: [
          'We count visits to this website with Cloudflare Web Analytics, to see how many people come and which pages they read. It sets no cookies, stores nothing on your device and does not follow you to other websites. It shows us totals, not individual people.',
        ],
      },
      {
        id: 'rights',
        label: 'Your rights',
        paragraphs: [
          'You can ask us which details we hold about you, ask us to correct them, ask us to delete them, or withdraw your agreement at any time. Send us a message through the contact form saying what you want, and we will confirm by email once it is done.',
          'If you are not happy with our answer, you can complain to the Data Protection Board of India.',
        ],
      },
      {
        id: 'contact',
        label: 'Contact',
        paragraphs: [
          'Zenacel Technologies is responsible for the details you send through the form. Write to us through the contact form for any question about this page or your details.',
        ],
      },
    ],
  },

  /** The 404 page (DESIGN.md §7). Draft for the owner to read. */
  notFound: {
    metaTitle: 'Page not found | Zenacel Technologies',
    heading: 'Page not found',
    text: 'The page you are looking for does not exist or has moved.',
    link: { label: 'Back to the home page', href: '/' },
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
