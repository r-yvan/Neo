'use client';

import { ArrowRight, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/brand';
import { LanguageToggle } from '@/components/language-toggle';
import { ThemeToggle } from '@/components/theme-toggle';
import { LinkButton } from '@/components/ui/button';
import { Drawer } from '@/components/ui/overlay';
import { useCopy } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

export function SiteNav() {
  const t = useCopy();
  const links = [
    { href: '#categories', label: t.nav.categories },
    { href: '#how', label: t.nav.how },
    { href: '#owners', label: t.nav.earn },
    { href: '#faq', label: t.nav.faq },
  ];
  const { status } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const signedIn = status === 'authenticated';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-6 top-6 z-50 mx-auto max-w-[1180px] rounded-full border transition-[background,border-color,box-shadow] duration-300 sm:inset-x-8',
        scrolled ? 'border-line bg-surface/95 shadow-pop backdrop-blur-2xl' : 'border-line bg-surface/95 backdrop-blur-xl',
      )}
    >
      <nav className="flex h-16 items-center gap-3 pl-5 pr-2.5">
        <Logo />
        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full whitespace-nowrap px-3 py-2 text-[15px] font-medium tracking-[-0.03em] text-fg-2 transition-colors hover:bg-surface-3 hover:text-fg"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2.5">
          <LanguageToggle />
          <ThemeToggle className="hidden xl:inline-flex" />
          {signedIn ? (
            <LinkButton href="/app" size="sm" className="h-11 px-5 text-[15px] max-sm:h-10 max-sm:px-4 max-sm:text-[14px]">
              {t.nav.open} <ArrowRight className="size-3.5" />
            </LinkButton>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="hidden whitespace-nowrap rounded-full px-3 py-2 text-[15px] font-medium tracking-[-0.03em] text-fg-2 transition-colors hover:text-fg sm:inline-flex"
              >
                {t.nav.signIn}
              </Link>
              <LinkButton href="/sign-in?new=1" size="sm" className="h-11 px-5 text-[15px] max-sm:h-10 max-sm:px-4 max-sm:text-[14px]">
                {t.nav.start}
              </LinkButton>
            </>
          )}
          <button
            className="grid size-9 place-items-center rounded-full text-fg-2 hover:bg-surface-3 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label={t.nav.openMenu}
          >
            <Menu className="size-5" />
          </button>
        </div>
      </nav>

      <Drawer open={open} onClose={() => setOpen(false)} side="right">
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Logo />
          <button className="grid size-9 place-items-center rounded-full hover:bg-surface-3" onClick={() => setOpen(false)} aria-label={t.nav.closeMenu}>
            <X className="size-5" />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-1 p-4">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-full px-4 py-3 text-[18px] font-light tracking-[-0.07em] text-fg hover:bg-surface-3"
            >
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex flex-col gap-3 border-t border-line p-4">
          <ThemeToggle className="self-start" />
          {signedIn ? (
            <LinkButton href="/app" size="lg">
              {t.nav.open} <ArrowRight className="size-4" />
            </LinkButton>
          ) : (
            <>
              <LinkButton href="/sign-in?new=1" size="lg">
                {t.nav.start}
              </LinkButton>
              <LinkButton href="/sign-in" size="lg" variant="secondary">
                {t.nav.signIn}
              </LinkButton>
            </>
          )}
        </div>
      </Drawer>
    </header>
  );
}
