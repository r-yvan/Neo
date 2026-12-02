import Link from 'next/link';
import { LoaderCircle } from 'lucide-react';
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger' | 'outline-danger' | 'inverse';
type Size = 'sm' | 'md' | 'lg' | 'xl' | 'icon' | 'icon-sm';

const base =
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-bold tracking-[-0.03em] transition-[background,color,box-shadow,transform,border-color,opacity] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary:
    'bg-accent text-white shadow-[0_1px_0_rgb(255_255_255/0.18)_inset,0_8px_20px_-8px_var(--glow)] hover:bg-accent-strong',
  secondary: 'border border-line bg-surface text-fg hover:border-line-strong hover:bg-surface-2',
  ghost: 'text-fg-2 hover:bg-surface-3 hover:text-fg',
  soft: 'bg-accent-soft text-accent hover:bg-accent/15',
  danger: 'bg-danger text-white hover:opacity-90',
  'outline-danger': 'border border-danger/30 bg-surface text-danger hover:bg-danger-soft',
  inverse: 'bg-fg text-bg hover:opacity-90',
};

const sizes: Record<Size, string> = {
  sm: 'h-8 rounded-full px-3 text-[13px]',
  md: 'h-10 rounded-full px-4 text-sm',
  lg: 'h-12 rounded-full px-5 text-[15px]',
  xl: 'h-14 rounded-full px-7 text-[16px]',
  icon: 'size-10 rounded-full',
  'icon-sm': 'size-8 rounded-full',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  pill?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, pill, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(base, variants[variant], sizes[size], pill && 'rounded-full', className)}
      {...rest}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      <span className={cn('inline-flex items-center gap-2', loading && size.startsWith('icon') && 'hidden')}>
        {children}
      </span>
    </button>
  );
});

export interface LinkButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: Variant;
  size?: Size;
  pill?: boolean;
}

export function LinkButton({ href, variant = 'primary', size = 'md', pill, className, children, ...rest }: LinkButtonProps) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], pill && 'rounded-full', className)} {...rest}>
      {children}
    </Link>
  );
}
