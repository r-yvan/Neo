'use client';

import { ArrowRight, Smartphone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BlurText, Reveal } from '@/components/motion';
import { Button } from '@/components/ui/button';
import { formatPhoneTyping, normalizePhone } from '@/lib/format';
import { useCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { RwandaMap } from './rwanda-map';
import { Section } from './section';

const INTENTS = ['rent', 'owner', 'both'];

export function FinalCta() {
  const t = useCopy().cta;
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [intent, setIntent] = useState('rent');
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizePhone(phone);
    if (!normalized) {
      setError(t.error);
      return;
    }
    const params = new URLSearchParams({ phone: normalized });
    if (intent !== 'rent') params.set('intent', 'owner');
    router.push(`/sign-in?${params.toString()}`);
  };

  return (
    <Section id="start" flip className="isolate overflow-hidden">
      <div
        className="pointer-events-none absolute right-[-10%] top-1/2 -z-10 size-[720px] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] opacity-40 blur-3xl"
        aria-hidden
      />
      <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <BlurText
            className="mt-5 display text-[clamp(34px,4.2vw,64px)]"
            parts={[{ text: t.muted, className: 'text-faint' }, { text: t.strong }]}
          />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[480px] text-[16.5px] leading-relaxed text-muted">
              {t.body}
            </p>
            <form onSubmit={submit} className="mt-8 max-w-[480px]" noValidate>
              <div
                className={cn(
                  'flex items-center gap-2 rounded-full border bg-surface p-1.5 pl-5 transition-[border-color,box-shadow] focus-within:border-accent focus-within:shadow-[0_0_0_4px_var(--accent-soft)]',
                  error ? 'border-danger' : 'border-line',
                )}
              >
                <Smartphone className="size-4 shrink-0 text-faint" />
                <span className="text-[15px] text-muted">+250</span>
                <input
                  value={phone}
                  onChange={(e) => {
                    setPhone(formatPhoneTyping(e.target.value));
                    setError(null);
                  }}
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="078 123 4567"
                  aria-label={t.phone}
                  className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-faint"
                />
                <Button type="submit" size="md" className="h-12 px-5">
                  {t.start} <ArrowRight className="size-4" />
                </Button>
              </div>
              {error && <p className="mt-2 text-[13px] text-danger">{error}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {INTENTS.map((id, i) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIntent(id)}
                    className={cn(
                      'h-8 rounded-full border px-3 text-[12.5px] transition-colors',
                      intent === id ? 'border-fg bg-fg text-bg' : 'border-line text-muted hover:text-fg',
                    )}
                  >
                    {t.intents[i]}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-[12.5px] text-faint">{t.note}</p>
            </form>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <RwandaMap label={t.mapLabel} className="mx-auto w-full max-w-[520px]" />
        </Reveal>
      </div>
    </Section>
  );
}
