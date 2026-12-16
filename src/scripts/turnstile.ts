// Cloudflare Turnstile in the browser (T-11): the spam check that proves a
// person sends the contact form. Its script is fetched only when the visitor
// starts using the form (first focus), not with the page, so the page stays
// light and nothing outside loads for people who only read. The widget stays
// invisible unless Cloudflare needs the visitor to tick a box
// (`appearance: 'interaction-only'`).

/** Cloudflare's script, explicit rendering (docs: Turnstile client-side). */
export const TURNSTILE_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/** How long Send waits for a token before giving up. */
const TOKEN_WAIT_MS = 15_000;

interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;

function loadScript(): Promise<TurnstileApi> {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const script = document.createElement('script');
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile missing'));
    script.onerror = () => {
      loading = null;
      reject(new Error('Turnstile did not load'));
    };
    document.head.append(script);
  });
  return loading;
}

export interface Challenge {
  /** Start loading and rendering (call on first focus). */
  prepare(): void;
  /** A fresh token, or null when the check failed or took too long. */
  token(): Promise<string | null>;
  /** Ask for a new token after each send (tokens are single use). */
  reset(): void;
}

export function createChallenge(container: HTMLElement, sitekey: string): Challenge {
  let widgetId: string | null = null;
  let current: string | null = null;
  let waiting: ((token: string | null) => void)[] = [];
  const settle = (token: string | null) => {
    current = token;
    for (const resolve of waiting) resolve(token);
    waiting = [];
  };

  const prepare = () => {
    if (widgetId !== null) return;
    loadScript()
      .then((api) => {
        widgetId ??= api.render(container, {
          sitekey,
          appearance: 'interaction-only',
          theme: 'dark',
          callback: (token: string) => settle(token),
          'error-callback': () => settle(null),
          'expired-callback': () => {
            current = null;
          },
        });
      })
      .catch(() => settle(null));
  };

  return {
    prepare,
    token() {
      if (current) return Promise.resolve(current);
      prepare();
      return new Promise((resolve) => {
        waiting.push(resolve);
        setTimeout(() => resolve(null), TOKEN_WAIT_MS);
      });
    },
    reset() {
      current = null;
      if (widgetId !== null) window.turnstile?.reset(widgetId);
    },
  };
}
