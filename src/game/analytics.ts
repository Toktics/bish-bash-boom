/**
 * Standalone GA4 — Bish Bash Boom! on toktics.github.io/bish-bash-boom/ ONLY.
 *
 * Uses the same standalone stream (G-ZYFY71C33V) as Sneaky Scribble / Match Quake / Wild Goose Chase.
 * Double-gated so Poki and CrazyGames SDK builds tree-shake every GA reference at compile time
 * (Poki policy rejects Google Analytics in portal builds):
 *   1. Compile-time gate: VITE_PLATFORM is NOT 'poki' and NOT 'crazygames'.
 *   2. Runtime host + path allowlist: only toktics.github.io/bish-bash-boom/ collects.
 */

const GA_ID = 'G-ZYFY71C33V';
const GAME_ID = 'bish-bash-boom';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const IS_STANDALONE_BUILD =
  import.meta.env.VITE_PLATFORM !== 'poki' &&
  import.meta.env.VITE_PLATFORM !== 'crazygames';

let inited = false;

export function analyticsInit(): void {
  if (!IS_STANDALONE_BUILD || inited) return;
  if (
    typeof location === 'undefined' ||
    location.hostname !== 'toktics.github.io' ||
    !location.pathname.startsWith('/bish-bash-boom')
  ) {
    return;
  }
  inited = true;

  const dl = (window.dataLayer ??= []);
  // Official gtag contract: push the arguments object (not a rest array).
  window.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    dl.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, {
    game_id: GAME_ID,
    build_profile: 'standalone',
    send_page_view: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

export function analyticsEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
): void {
  if (!IS_STANDALONE_BUILD || !inited || typeof window.gtag !== 'function') return;
  window.gtag('event', name, {
    game_id: GAME_ID,
    build_profile: 'standalone',
    ...params,
  });
}
