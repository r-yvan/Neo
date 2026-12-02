'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { en, type Copy } from './copy/en';
import { rw } from './copy/rw';

export type Locale = 'en' | 'rw';
const COPY: Record<Locale, Copy> = { en, rw };
const KEY = 'rentit.locale';

const LocaleContext = createContext<{ locale: Locale; setLocale: (l: Locale) => void }>({ locale: 'en', setLocale: () => {} });

/** Remembers the visitor's language. First visit: Kinyarwanda if the browser asks for it, otherwise English. */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, set] = useState<Locale>('en');

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {
      /* storage blocked */
    }
    if (saved === 'en' || saved === 'rw') set(saved);
    else if (navigator.language.toLowerCase().startsWith('rw')) set('rw');
  }, []);

  const setLocale = (l: Locale) => {
    set(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  };

  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);

/** Copy for the current language; also marks the document's language on public pages. */
export function useCopy(): Copy {
  const { locale } = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale;
    return () => {
      document.documentElement.lang = 'en';
    };
  }, [locale]);
  return COPY[locale];
}
