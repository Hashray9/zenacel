// The contact form's checks (DESIGN.md §6 "Contact", §7 form messages), kept
// free of the page so they can be tested alone. The page checks before
// sending (saves the visitor a round trip); the server checks again
// (src/lib/contact-send.ts) with the same rules.

export type ContactProblem = 'name' | 'email' | 'phone';

/** One @, something on both sides, and a dot in the part after it. */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** A country's phone rule: its dialling code and the national lengths it takes. */
export interface PhoneRule {
  dial: string;
  lengths: readonly number[];
  /** The home prefix dropped when typed first ("0" in India), if any. */
  trunk?: string;
}

/** The longest number the country takes (India: 10). */
export const maxDigits = (rule: PhoneRule): number => Math.max(...rule.lengths);

/**
 * What the phone box keeps while the visitor types or pastes (owner,
 * 2026-12-16: digits only, no more than the country allows). A pasted
 * "+91 …" or "0091 …" loses the country code; letters, spaces and signs go;
 * the home prefix ("0" in India and the UK, "1" in the US) goes when typed
 * first; the rest is cut at the country's longest length.
 */
export function typedPhone(raw: string, rule: PhoneRule): string {
  let n = raw.trim();
  if (n.startsWith(`+${rule.dial}`)) n = n.slice(rule.dial.length + 1);
  else if (n.startsWith(`00${rule.dial}`)) n = n.slice(rule.dial.length + 2);
  n = n.replace(/\D/g, '');
  if (rule.trunk && n.startsWith(rule.trunk)) n = n.slice(rule.trunk.length);
  return n.slice(0, maxDigits(rule));
}

/**
 * The national number as plain digits, or null when it does not fit the
 * country. Spaces, dashes, dots and brackets are ignored; a typed "+91" or
 * "0091" (the same country's code) and one leading 0 (how many countries
 * write numbers at home, e.g. 090000 00000) are dropped. India: 10 digits.
 */
export function phoneDigits(raw: string, rule: PhoneRule): string | null {
  let n = raw.replace(/[\s().-]/g, '');
  if (n.startsWith(`+${rule.dial}`)) n = n.slice(rule.dial.length + 1);
  else if (n.startsWith(`00${rule.dial}`)) n = n.slice(rule.dial.length + 2);
  if (!/^\d+$/.test(n)) return null;
  if (
    n.startsWith('0') &&
    !rule.lengths.includes(n.length) &&
    rule.lengths.includes(n.length - 1)
  ) {
    n = n.slice(1);
  }
  return rule.lengths.includes(n.length) ? n : null;
}

/**
 * The fields that need fixing, in page order; empty when the form is fine.
 * The phone is checked whenever `phone` is given (the form always gives it:
 * it is required, owner 2026-12-16); `rule` is null for an unknown country.
 */
export function contactProblems(input: {
  name: string;
  email: string;
  phone?: string;
  rule?: PhoneRule | null;
}): ContactProblem[] {
  const problems: ContactProblem[] = [];
  if (input.name.trim() === '') problems.push('name');
  if (!EMAIL.test(input.email.trim())) problems.push('email');
  if (input.phone !== undefined && (!input.rule || phoneDigits(input.phone, input.rule) === null)) {
    problems.push('phone');
  }
  return problems;
}
