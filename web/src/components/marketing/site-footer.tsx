'use client';

import Link from 'next/link';
import { Logo } from '@/components/brand';
import { useCopy } from '@/lib/i18n';

export function SiteFooter() {
  const t = useCopy().footer;
  return (
    <footer className="panel relative px-6 pt-14 sm:px-12 sm:pt-20">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 md:flex-row md:justify-between">
        <div className="max-w-[440px]">
          <Logo size="lg" />
          <p className="mt-5 text-[14px] text-muted">{t.body}</p>
        </div>
        <div className="flex flex-col gap-2 text-[16px] font-medium tracking-[-0.03em] md:items-end">
          <a href="#how" className="hover:text-accent">
            {t.how}
          </a>
          <a href="#faq" className="hover:text-accent">
            {t.faq}
          </a>
          <a href="mailto:support@neoevents.rw" className="hover:text-accent">
            {t.contact}
          </a>
          <Link href="/sign-in" className="hover:text-accent">
            {t.signIn}
          </Link>
          <p className="mt-3 text-[13px] font-normal text-muted">© {new Date().getFullYear()} RentIt · Kigali, Rwanda</p>
        </div>
      </div>
      <p
        aria-hidden
        className="pointer-events-none mt-12 select-none whitespace-nowrap pb-[0.06em] text-center text-[clamp(88px,31vw,560px)] font-light leading-[0.86] tracking-[-0.08em] text-fg"
      >
        RentIt<span className="text-accent">.</span>
      </p>
    </footer>
  );
}
