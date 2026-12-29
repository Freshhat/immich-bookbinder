import { useSyncExternalStore } from 'react';
import { normalizeLocale, type Locale } from '@bookbinder/shared';

/**
 * The language of the interface. It lives outside React because the JSX runtime (`i18n/jsx`) and the
 * formatters read it while rendering. Start value: what this browser used last, else the browser's
 * language; behind the login the server's setting wins (`useServerLocale`).
 */
const STORAGE_KEY = 'bookbinder.locale';

function initial(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) return normalizeLocale(stored);
  } catch {
    // Storage can be blocked; the browser's language is good enough.
  }
  return typeof navigator === 'undefined' ? 'en' : normalizeLocale(navigator.language);
}

let current: Locale = initial();
const listeners = new Set<() => void>();
document.documentElement.lang = current;

export function uiLocale(): Locale {
  return current;
}

export function setUiLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Not remembered, still applied.
  }
  if (locale === current) return;
  current = locale;
  document.documentElement.lang = locale;
  for (const l of listeners) l();
}

/** The current language, for the one component that remounts the app when it changes. */
export function useUiLocale(): Locale {
  return useSyncExternalStore((l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  }, uiLocale);
}
