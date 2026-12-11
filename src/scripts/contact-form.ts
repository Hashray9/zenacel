// Contact form behaviour (DESIGN.md §6 "Contact", §10). Without this script
// the form still works: the browser checks the required fields and the form
// posts to the address in its `action`. With it, the checks and the message
// appear next to Send, announced to screen readers (`aria-live="polite"` on
// the message). The words come from the form's data attributes, which the
// page fills from the content file.
import { contactProblems } from '../lib/contact-check';

export function watchContactForm(form: HTMLFormElement): void {
  const message = form.querySelector<HTMLElement>('[data-form-message]');
  const name = form.elements.namedItem('name');
  const email = form.elements.namedItem('email');
  if (!message || !(name instanceof HTMLInputElement) || !(email instanceof HTMLInputElement)) {
    return;
  }

  // Our message replaces the browser's own bubbles.
  form.noValidate = true;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const problems = contactProblems({ name: name.value, email: email.value });
    name.toggleAttribute('aria-invalid', problems.includes('name'));
    email.toggleAttribute('aria-invalid', problems.includes('email'));
    if (problems.length > 0) {
      message.textContent = form.dataset.invalid ?? '';
      (problems[0] === 'name' ? name : email).focus();
      return;
    }
    message.textContent = form.dataset.notConnected ?? '';
  });
}
