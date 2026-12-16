// The contact form's server side (T-11), kept free of Astro and Cloudflare so
// the unit tests can run it with a fake `fetch`: check the fields again,
// ask Cloudflare Turnstile whether a person sent them, then send one email
// through Resend to the inbox. Every key and the inbox come in as `config`
// (Cloudflare secrets, docs/product/TURNSTILE_SETUP.md, RESEND_SETUP.md).
// While any of them is missing, nothing is called and the answer is
// `not-configured`: the page then keeps saying "not connected yet".
import { contactProblems, phoneDigits } from './contact-check.ts';
import { countries } from '../content/countries.ts';

export const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
export const RESEND_SEND_URL = 'https://api.resend.com/emails';

/** Longest accepted values; longer ones are refused, never cut. */
export const LIMITS = {
  name: 200,
  email: 254,
  phone: 32,
  country: 2,
  need: 5000,
  token: 2048,
} as const;

/** Outside calls give up after this long, so a slow service cannot hang the form. */
export const TIMEOUT_MS = 10_000;

export interface ContactInput {
  name: string;
  email: string;
  /** The phone number as typed, and the chosen country's ISO code (e.g. IN). */
  phone: string;
  country: string;
  need: string;
  token: string;
}

export interface ContactConfig {
  turnstileSecret?: string | undefined;
  resendApiKey?: string | undefined;
  /** The inbox that receives messages (Q-0001). */
  to?: string | undefined;
  /** The sender Resend may use, e.g. `Zenacel website <form@zenacel.com>`. */
  from?: string | undefined;
}

/** Field labels for the email body: the form's own words (site.ts). */
export interface EmailLabels {
  name: string;
  email: string;
  phone: string;
  need: string;
}

export type ContactCode = 'sent' | 'invalid' | 'not-configured' | 'spam-check' | 'send-failed';

export interface ContactOutcome {
  status: 200 | 400 | 403 | 502 | 503;
  code: ContactCode;
}

const outcome = (status: ContactOutcome['status'], code: ContactCode): ContactOutcome => ({
  status,
  code,
});

/** The request body as fields, or null when it is not the form's shape. */
export function parseInput(body: unknown): ContactInput | null {
  if (typeof body !== 'object' || body === null) return null;
  const b = body as Record<string, unknown>;
  const field = (key: keyof ContactInput) => (typeof b[key] === 'string' ? b[key] : '');
  if (typeof b.name !== 'string' || typeof b.email !== 'string') return null;
  return {
    name: field('name'),
    email: field('email'),
    phone: field('phone'),
    country: field('country'),
    need: field('need'),
    token: field('token'),
  };
}

/** True only when every secret and both addresses are set. */
export function isConfigured(config: ContactConfig): boolean {
  return [config.turnstileSecret, config.resendApiKey, config.to, config.from].every(
    (v) => typeof v === 'string' && v.trim() !== '',
  );
}

/** The fields are filled, valid and not too long. */
export function isValid(input: ContactInput): boolean {
  const rule = countries.find((c) => c.iso === input.country) ?? null;
  if (contactProblems({ ...input, rule }).length > 0) return false;
  return (Object.keys(LIMITS) as (keyof typeof LIMITS)[]).every(
    (key) => input[key].length <= LIMITS[key],
  );
}

/** One line, no control characters: safe for an email subject. */
const oneLine = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();

/** "+91 9000000000": the dialling code and the national digits. */
export function phoneLine(input: ContactInput): string {
  const rule = countries.find((c) => c.iso === input.country);
  const digits = rule ? phoneDigits(input.phone, rule) : null;
  return rule && digits ? `+${rule.dial} ${digits}` : oneLine(input.phone);
}

/** The email the owner receives. Reply goes straight to the visitor. */
export function buildEmail(input: ContactInput, config: ContactConfig, labels: EmailLabels) {
  const name = oneLine(input.name);
  return {
    from: config.from,
    to: [config.to],
    reply_to: input.email.trim(),
    subject: `${name} (zenacel.com)`,
    text: [
      `${labels.name}: ${name}`,
      `${labels.email}: ${input.email.trim()}`,
      `${labels.phone}: ${phoneLine(input)}`,
      '',
      `${labels.need}:`,
      input.need.trim(),
    ].join('\n'),
  };
}

export interface HandleArgs {
  input: ContactInput | null;
  config: ContactConfig;
  labels: EmailLabels;
  fetch: typeof fetch;
  /** The visitor's IP from Cloudflare (CF-Connecting-IP), passed to Turnstile only. */
  remoteIp?: string | null | undefined;
}

/** Check, verify, send. Never throws: every path ends in an outcome. */
export async function handleContact(args: HandleArgs): Promise<ContactOutcome> {
  const { input, config, labels } = args;
  if (!isConfigured(config)) return outcome(503, 'not-configured');
  if (!input || !isValid(input) || input.token === '') return outcome(400, 'invalid');

  try {
    const form = new URLSearchParams({
      secret: config.turnstileSecret ?? '',
      response: input.token,
    });
    if (args.remoteIp) form.set('remoteip', args.remoteIp);
    const check = await args.fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const result = (await check.json()) as { success?: unknown };
    if (result.success !== true) return outcome(403, 'spam-check');
  } catch {
    return outcome(403, 'spam-check');
  }

  try {
    const sent = await args.fetch(RESEND_SEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(buildEmail(input, config, labels)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return sent.ok ? outcome(200, 'sent') : outcome(502, 'send-failed');
  } catch {
    return outcome(502, 'send-failed');
  }
}
