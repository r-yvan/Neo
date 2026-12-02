import { LoaderCircle, Star } from 'lucide-react';
import { initials as toInitials, mediaUrl } from '@/lib/format';
import { cn } from '@/lib/utils';

/* ----------------------------------------------------------------- badge */

export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

const tones: Record<Tone, string> = {
  neutral: 'bg-surface-3 text-fg-2',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};

export function Badge({
  tone = 'neutral',
  dot,
  pulse,
  className,
  children,
}: {
  tone?: Tone;
  dot?: boolean;
  pulse?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium leading-none',
        tones[tone],
        className,
      )}
    >
      {dot && (
        <span className="relative flex size-1.5">
          {pulse && <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />}
          <span className="relative size-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}

/* --------------------------------------------------------------- avatars */

export function Avatar({
  name,
  src,
  size = 36,
  className,
  tone = 'ink',
}: {
  name?: string | null;
  src?: string | null;
  size?: number;
  className?: string;
  tone?: 'ink' | 'soft' | 'accent';
}) {
  const url = mediaUrl(src);
  const style = { width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.36)) };
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={name ?? ''}
        style={style}
        className={cn('shrink-0 rounded-full object-cover ring-1 ring-line', className)}
      />
    );
  }
  return (
    <span
      style={style}
      aria-hidden
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full font-bold tracking-tight',
        tone === 'ink' && 'bg-fg text-bg',
        tone === 'soft' && 'bg-surface-3 text-fg-2',
        tone === 'accent' && 'bg-accent-soft text-accent',
        className,
      )}
    >
      {toInitials(name)}
    </span>
  );
}

/* --------------------------------------------------------------- loading */

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle className={cn('size-5 animate-spin text-muted', className)} aria-label="Loading" />;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-xl', className)} aria-hidden />;
}

/* ----------------------------------------------------------------- stars */

export function Stars({ value, size = 14, className }: { value: number; size?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i <= Math.round(value) ? 'fill-star text-star' : 'fill-surface-3 text-line-strong'}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

export function Rating({ value, count, className }: { value: number; count: number; className?: string }) {
  if (!count) return <span className={cn('text-[13px] text-muted', className)}>New</span>;
  return (
    <span className={cn('inline-flex items-center gap-1 text-[13px] text-fg-2', className)}>
      <Star className="size-3.5 fill-star text-star" strokeWidth={1.5} />
      <span className="font-medium text-fg">{value.toFixed(1)}</span>
      <span className="text-muted">({count})</span>
    </span>
  );
}

/* ---------------------------------------------------------------- states */

export function EmptyState({
  icon,
  title,
  body,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  body?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-line-strong bg-surface/60 px-6 py-14 text-center',
        className,
      )}
    >
      {icon && (
        <div className="mb-4 grid size-14 place-items-center rounded-2xl border border-line bg-surface text-accent shadow-card">
          {icon}
        </div>
      )}
      <h3 className="text-[17px] font-bold tracking-tight text-fg">{title}</h3>
      {body && <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-danger/20 bg-danger-soft px-6 py-10 text-center">
      <p className="max-w-md text-[14px] text-fg-2">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-[13px] font-medium text-accent hover:underline">
          Try again
        </button>
      )}
    </div>
  );
}
