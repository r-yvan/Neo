'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

const SQUIRCLE = 'M256 0C466 0 512 46 512 256C512 466 466 512 256 512C46 512 0 466 0 256C0 46 46 0 256 0Z';
const MARK = 'M148 104H296A76 76 0 0 1 296 256H220L372 408H296L148 260ZM148 290L266 408H148Z';

/** The RentIt app icon: an R cut in two, owner and renter. Same artwork as `public/icon.svg`. */
export function AppIcon({ className, title = 'RentIt' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={cn('shrink-0', className)} role="img" aria-label={title}>
      <path d={SQUIRCLE} fill="#F4442E" />
      <path d={MARK} fill="#fff" />
    </svg>
  );
}

export function Logo({
  href = '/',
  className,
  size = 'md',
}: {
  href?: string | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const icon = size === 'sm' ? 'size-6' : size === 'lg' ? 'size-9' : 'size-7';
  const text = size === 'sm' ? 'text-[17px]' : size === 'lg' ? 'text-[24px]' : 'text-[20px]';
  const content = (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <AppIcon className={icon} />
      <span className={cn(text, 'font-bold tracking-[-0.065em] text-fg')}>RentIt</span>
    </span>
  );
  if (!href) return content;
  return (
    <Link href={href} aria-label="RentIt home" className="rounded-lg">
      {content}
    </Link>
  );
}
