// Every word on the site (CLAUDE.md rule 2), copied from DESIGN.md §7.
// T-01 starts it with what the first page shows; T-02 adds the rest of §7
// and the test that the page text matches this file.

export const site = {
  name: 'Zenacel Technologies',
  lang: 'en',
  meta: {
    title: 'Zenacel Technologies',
    description:
      'Zenacel is a software studio. We design, build and support custom software for businesses.',
  },
  hero: {
    intro:
      'Zenacel is a software studio. We design, build and support custom software for businesses.',
    statement: 'Software built around your business.',
  },
} as const;
