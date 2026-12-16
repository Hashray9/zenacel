// Contact form behaviour (DESIGN.md §6 "Contact", §10; T-06, T-11). Without
// this script the form still works: the browser checks the required fields
// and the form opens the visitor's email app (its `action` is the mailto
// address). With it, the checks and the message appear next to Send,
// announced to screen readers (`aria-live="polite"` on the message), and the
// form is sent to /api/contact once the site has a Turnstile site key
// (`data-sitekey`, set at build time). Without a site key, or while the
// server has no keys or inbox yet, a correct form shows "not connected yet".
// The words come from the form's data attributes, filled from the content file.
import { contactProblems, typedPhone, type PhoneRule } from '../lib/contact-check';
import { createChallenge } from './turnstile';

/** What /api/contact answers (src/lib/contact-send.ts). */
type Code = 'sent' | 'invalid' | 'not-configured' | 'spam-check' | 'send-failed';

export function watchContactForm(form: HTMLFormElement): void {
  const message = form.querySelector<HTMLElement>('[data-form-message]');
  const name = form.elements.namedItem('name');
  const email = form.elements.namedItem('email');
  const need = form.elements.namedItem('need');
  const phone = form.elements.namedItem('phone');
  const country = form.querySelector<HTMLSelectElement>('[data-phone-country]');
  const flag = form.querySelector<HTMLImageElement>('[data-phone-flag]');
  if (!message || !(name instanceof HTMLInputElement) || !(email instanceof HTMLInputElement)) {
    return;
  }
  const words = form.dataset;
  const say = (text: string | undefined) => {
    message.textContent = text ?? '';
  };

  const container = form.querySelector<HTMLElement>('[data-turnstile]');
  const challenge =
    words.sitekey && words.endpoint && container ? createChallenge(container, words.sitekey) : null;
  if (challenge) form.addEventListener('focusin', () => challenge.prepare(), { once: true });

  // The page starts with the "needs JavaScript" line in the message (D-0009);
  // JavaScript is running, so clear it.
  say('');

  // Our message replaces the browser's own bubbles.
  form.noValidate = true;
  let busy = false;

  // The flag follows the chosen country (owner, 2026-12-16).

  /** The chosen country's rule, from its option (`data-dial`, `data-lengths`). */
  const phoneRule = (): PhoneRule | null => {
    const option = country?.selectedOptions[0];
    if (!option?.dataset.dial || !option.dataset.lengths) return null;
    return {
      dial: option.dataset.dial,
      lengths: option.dataset.lengths.split(' ').map(Number),
      trunk: option.dataset.trunk ?? '',
    };
  };

  // The number box keeps digits only, no more than the country takes (owner,
  // 2026-12-16): letters and signs vanish as typed or pasted, a pasted "+91"
  // goes. No `maxlength`: it would cut a pasted "+91 90000 00000" too early.
  const keepDigits = () => {
    const rule = phoneRule();
    if (!(phone instanceof HTMLInputElement) || !rule) return;
    const kept = typedPhone(phone.value, rule);
    if (kept !== phone.value) phone.value = kept;
  };
  if (phone instanceof HTMLInputElement) phone.addEventListener('input', keepDigits);

  // The flag follows the chosen country, and the number is cut to its length.
  country?.addEventListener('change', () => {
    if (flag) flag.src = `/flags/${country.value.toLowerCase()}.svg`;
    keepDigits();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (busy) return;
    const phoneField = phone instanceof HTMLInputElement ? phone : null;
    const problems = contactProblems({
      name: name.value,
      email: email.value,
      ...(phoneField ? { phone: phoneField.value, rule: phoneRule() } : {}),
    });
    name.toggleAttribute('aria-invalid', problems.includes('name'));
    email.toggleAttribute('aria-invalid', problems.includes('email'));
    phoneField?.toggleAttribute('aria-invalid', problems.includes('phone'));
    if (problems.length > 0) {
      const first = problems[0];
      say(first === 'phone' ? words.invalidPhone : words.invalid);
      (first === 'name' ? name : first === 'email' ? email : (phoneField ?? email)).focus();
      return;
    }
    if (!challenge || !words.endpoint) {
      say(words.notConnected);
      return;
    }

    busy = true;
    form.setAttribute('aria-busy', 'true');
    say(words.sending);
    void send(words.endpoint, challenge).then((code) => {
      if (code === 'sent') {
        say(words.sent);
        form.reset();
      } else if (code === 'not-configured') say(words.notConnected);
      else if (code === 'invalid') say(words.invalid);
      else say(words.failed);
      challenge.reset();
      busy = false;
      form.removeAttribute('aria-busy');
    });
  });

  async function send(endpoint: string, check: NonNullable<typeof challenge>): Promise<Code> {
    const token = await check.token();
    if (!token) return 'spam-check';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: (name as HTMLInputElement).value,
          email: (email as HTMLInputElement).value,
          phone: phone instanceof HTMLInputElement ? phone.value : '',
          country: country?.value ?? '',
          need: need instanceof HTMLTextAreaElement ? need.value : '',
          token,
        }),
      });
      const body = (await response.json()) as { code?: Code };
      return body.code ?? 'send-failed';
    } catch {
      return 'send-failed';
    }
  }
}
