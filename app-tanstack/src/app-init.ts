/**
 * Side-effect module: client-only, production-only initialization (Sentry).
 * Imported once from __root.tsx. Listed in package.json "sideEffects" so the
 * production build does not tree-shake it away.
 */
import * as Sentry from '@sentry/react';
import useUserStore from '@app/zustand/user';

let chunkReloading = false;

if (typeof window !== 'undefined') {
  // A tab opened before a deploy still asks for chunks that no longer exist: reload once to get the new ones.
  // Guarded against a loop, so a chunk that really fails still reaches Sentry.
  window.addEventListener('vite:preloadError', (event) => {
    const key = 'chunk-reload-at';
    try {
      if (Date.now() - Number(sessionStorage.getItem(key)) < 60_000) return;
      sessionStorage.setItem(key, String(Date.now()));
    } catch {
      return;
    }
    // preventDefault makes Vite resolve the failed import with `undefined`, so TanStack Router throws
    // "reading 'component'" before the reload lands. Those errors are noise: drop them in beforeSend.
    chunkReloading = true;
    event.preventDefault();
    window.location.reload();
  });
  // Client-only polyfill for the `scrollend` event (used by carousels/snap UIs). Nothing breaks without it.
  import('@af-utils/scrollend-polyfill').catch(() => {});
  // The user store uses skipHydration (SSR-safe); rehydrate it from localStorage now.
  useUserStore.persist.rehydrate();
}

if (import.meta.env.PROD && typeof window !== 'undefined') {
  Sentry.init({
    dsn: 'https://f236c855f25740bcba54f33469b35452@o117731.ingest.us.sentry.io/5991642',
    environment: `quizz-du-berger-${import.meta.env.VITE_ENV}`,
    sendDefaultPii: true,
    release: __VITE_BUILD_ID__,
    integrations: [Sentry.browserTracingIntegration()],
    maxValueLength: 10000,
    normalizeDepth: 10,
    tracesSampleRate: 0.05,
    ignoreErrors: [
      'Network request failed',
      'NetworkError',
      'withrealtime/messaging',
      'AbortError: The operation was aborted',
      'TypeError: cancelled',
      'TypeError: annulé',
      'DarkReader',
      '__firefox__',
      // Android in-app browsers (Facebook…) after their WebView bridge is torn down.
      'Java object is gone',
    ],
    beforeSend: (event) => (chunkReloading ? null : event),
  });
}
