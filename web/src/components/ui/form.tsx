'use client';

import { ChevronDown, Minus, Plus } from 'lucide-react';
import { forwardRef, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export const controlBase =
  'w-full rounded-full border border-line bg-surface text-[15px] text-fg outline-none transition-[border-color,box-shadow,background] duration-150 placeholder:text-faint hover:border-line-strong focus:border-accent focus:shadow-[0_0_0_4px_var(--accent-soft)] disabled:opacity-60 aria-[invalid=true]:border-danger aria-[invalid=true]:focus:shadow-[0_0_0_4px_var(--danger-soft)]';

export function Field({
  label,
  hint,
  error,
  htmlFor,
  optional,
  className,
  children,
}: {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: string | null;
  htmlFor?: string;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-[13px] font-medium text-fg">
          {label}
          {optional && <span className="ml-1 font-normal text-faint">(optional)</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-[12.5px] text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[12.5px] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  invalid?: boolean;
  inputClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { leading, trailing, invalid, className, inputClassName, ...rest },
  ref,
) {
  return (
    <div className={cn('relative flex items-center', className)}>
      {leading && (
        <span className="pointer-events-none absolute left-3.5 flex items-center text-faint">{leading}</span>
      )}
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(controlBase, 'h-12 px-5', leading && 'pl-10', trailing && 'pr-12', inputClassName)}
        {...rest}
      />
      {trailing && <span className="absolute right-2 flex items-center">{trailing}</span>}
    </div>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(
  function Textarea({ className, invalid, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(controlBase, 'min-h-28 resize-y rounded-3xl px-5 py-3 leading-relaxed', className)}
        {...rest}
      />
    );
  },
);

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, children, ...rest },
  ref,
) {
  return (
    <div className={cn('relative', className)}>
      <select ref={ref} className={cn(controlBase, 'h-12 appearance-none pl-4 pr-10')} {...rest}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </div>
  );
});

export function Switch({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 disabled:opacity-50',
        checked ? 'border-accent bg-accent' : 'border-line-strong bg-surface-3',
      )}
    >
      <span
        className={cn(
          'inline-block size-[18px] rounded-full bg-white shadow-sm transition-transform duration-200',
          checked ? 'translate-x-[22px]' : 'translate-x-[2px]',
        )}
      />
    </button>
  );
}

export function Checkbox({
  checked,
  onChange,
  children,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-2.5 text-[13px] text-muted', className)}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded-md border-line-strong accent-[var(--accent)]"
      />
      <span>{children}</span>
    </label>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 9999,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}) {
  const set = (n: number) => onChange(Math.min(max, Math.max(min, Number.isFinite(n) ? n : min)));
  return (
    <div className="inline-flex h-12 items-center rounded-full border border-line bg-surface">
      <button
        type="button"
        className="grid size-12 place-items-center text-fg-2 transition hover:text-accent disabled:opacity-30"
        onClick={() => set(value - 1)}
        disabled={value <= min}
        aria-label="Decrease"
      >
        <Minus className="size-4" />
      </button>
      <input
        inputMode="numeric"
        value={value}
        onChange={(e) => set(parseInt(e.target.value.replace(/\D/g, '') || '0', 10))}
        className="w-14 bg-transparent text-center text-[15px] font-medium outline-none"
        aria-label="Quantity"
      />
      <button
        type="button"
        className="grid size-12 place-items-center text-fg-2 transition hover:text-accent disabled:opacity-30"
        onClick={() => set(value + 1)}
        disabled={value >= max}
        aria-label="Increase"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}

/** Six boxes for a one-time code. Calls `onComplete` once all digits are in. */
export function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled,
  invalid,
  autoFocus,
  mask,
}: {
  value: string;
  onChange: (next: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
  mask?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (autoFocus) refs.current[Math.min(value.length, length - 1)]?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFocus]);

  const commit = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
    return clean;
  };

  return (
    <div className="flex gap-2 sm:gap-2.5" role="group" aria-label="One-time code">
      {Array.from({ length }, (_, i) => {
        const char = value[i] ?? '';
        const active = i === Math.min(value.length, length - 1);
        return (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type={mask ? 'password' : 'text'}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={length}
            value={char}
            disabled={disabled}
            aria-label={`Digit ${i + 1}`}
            aria-invalid={invalid || undefined}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const typed = e.target.value.replace(/\D/g, '');
              if (!typed) return;
              const next = commit((value.slice(0, i) + typed).slice(0, length));
              refs.current[Math.min(next.length, length - 1)]?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace') {
                e.preventDefault();
                const next = char ? value.slice(0, i) + value.slice(i + 1) : value.slice(0, Math.max(0, i - 1));
                commit(next);
                refs.current[Math.max(0, char ? i : i - 1)]?.focus();
              } else if (e.key === 'ArrowLeft') refs.current[Math.max(0, i - 1)]?.focus();
              else if (e.key === 'ArrowRight') refs.current[Math.min(length - 1, i + 1)]?.focus();
            }}
            onPaste={(e) => {
              e.preventDefault();
              const next = commit(e.clipboardData.getData('text'));
              refs.current[Math.min(next.length, length - 1)]?.focus();
            }}
            className={cn(
              'size-12 rounded-2xl border bg-surface text-center text-xl font-medium text-fg outline-none transition-all duration-150 sm:size-14 sm:text-2xl',
              'focus:border-accent focus:shadow-[0_0_0_4px_var(--accent-soft)]',
              invalid ? 'border-danger' : char ? 'border-line-strong' : 'border-line',
              active && !char && !disabled && 'border-accent/60',
            )}
          />
        );
      })}
    </div>
  );
}
