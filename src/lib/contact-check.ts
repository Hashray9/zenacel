// The contact form's checks (DESIGN.md §6 "Contact", §7 form messages), kept
// free of the page so they can be tested alone. The server checks again in
// T-11: these only save the visitor a round trip.

export type ContactProblem = 'name' | 'email';

/** One @, something on both sides, and a dot in the part after it. */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** The fields that need fixing, in page order; empty when the form is fine. */
export function contactProblems(input: { name: string; email: string }): ContactProblem[] {
  const problems: ContactProblem[] = [];
  if (input.name.trim() === '') problems.push('name');
  if (!EMAIL.test(input.email.trim())) problems.push('email');
  return problems;
}
