// POST /api/contact (T-11): the one page that runs on Cloudflare per request
// instead of being built ahead. It reads the form as JSON, then
// src/lib/contact-send.ts checks it, asks Turnstile and sends the email.
// Keys and the inbox are Cloudflare secrets read at request time; until they
// are saved the answer is 503 `not-configured` and nothing is sent.
// Only this site's own pages may post here (Origin check).
import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { handleContact, parseInput } from '../../lib/contact-send';
import { site } from '../../content/site';

export const prerender = false;

/** A form far longer than the field limits is refused before parsing. */
const MAX_BODY = 16 * 1024;

const answer = (status: number, code: string) =>
  Response.json({ code }, { status, headers: { 'Cache-Control': 'no-store' } });

export const POST: APIRoute = async ({ request, url }) => {
  if (request.headers.get('Origin') !== url.origin) return answer(403, 'wrong-origin');
  const type = request.headers.get('Content-Type') ?? '';
  // A browser without JavaScript posts the plain form (D-0009): nothing can
  // be sent without the spam check, so send it back to the form, which says
  // JavaScript is needed.
  if (
    type.startsWith('application/x-www-form-urlencoded') ||
    type.startsWith('multipart/form-data')
  ) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/#contact', 'Cache-Control': 'no-store' },
    });
  }
  if (!type.startsWith('application/json')) return answer(415, 'not-json');
  const raw = await request.text();
  if (raw.length > MAX_BODY) return answer(413, 'too-long');

  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {
    body = null;
  }

  const { form } = site.contact;
  const result = await handleContact({
    input: parseInput(body),
    config: {
      turnstileSecret: getSecret('TURNSTILE_SECRET_KEY'),
      resendApiKey: getSecret('RESEND_API_KEY'),
      to: getSecret('CONTACT_TO'),
      from: getSecret('CONTACT_FROM'),
    },
    labels: { name: form.name, email: form.email, phone: form.phone, need: form.need },
    fetch: (input, init) => fetch(input, init),
    remoteIp: request.headers.get('CF-Connecting-IP'),
  });
  return answer(result.status, result.code);
};

/** Anything but POST. */
export const ALL: APIRoute = () =>
  new Response(null, { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } });
