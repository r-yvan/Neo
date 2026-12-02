'use client';

import { useCopy, useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  const t = useCopy();
  return (
    <div role="radiogroup" aria-label={t.nav.language} className={cn('inline-flex rounded-full border border-line bg-surface/70 p-0.5', className)}>
      {(
        [
          ['en', 'EN', 'English'],
          ['rw', 'RW', 'Ikinyarwanda'],
        ] as const
      ).map(([id, label, name]) => (
        <button
          key={id}
          role="radio"
          aria-checked={locale === id}
          aria-label={name}
          lang={id}
          onClick={() => setLocale(id)}
          className={cn('h-7 rounded-full px-2.5 text-[12px] font-bold transition-colors', locale === id ? 'bg-fg text-bg' : 'text-muted hover:text-fg')}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
