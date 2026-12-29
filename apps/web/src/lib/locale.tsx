import { useEffect } from 'react';
import { setUiLocale } from '../i18n/locale.ts';
import { useSettings } from './queries.ts';

/** Behind the login the interface follows the language chosen in Settings. Not for the public viewer: it has no session. */
export function ServerLocale() {
  const locale = useSettings().data?.locale;
  useEffect(() => {
    if (locale) setUiLocale(locale);
  }, [locale]);
  return null;
}
