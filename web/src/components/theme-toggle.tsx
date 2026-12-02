'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from 'next-themes';
import { useEffect, useId, useState } from 'react';
import { cn } from '@/lib/utils';

const OPTIONS = [
  { value: 'light', icon: Sun, label: 'Light theme' },
  { value: 'system', icon: Monitor, label: 'Match system' },
  { value: 'dark', icon: Moon, label: 'Dark theme' },
] as const;

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const id = useId();
  useEffect(() => setMounted(true), []);
  const current = mounted ? (theme ?? 'system') : 'system';

  return (
    <div
      role="radiogroup"
      aria-label="Appearance"
      className={cn('inline-flex items-center gap-0.5 rounded-full border border-line bg-surface/70 p-0.5 backdrop-blur', className)}
    >
      {OPTIONS.map(({ value, icon: Icon, label }) => {
        const active = current === value;
        return (
          <button
            key={value}
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              'relative grid size-7 place-items-center rounded-full transition-colors',
              active ? 'text-fg' : 'text-faint hover:text-fg-2',
            )}
          >
            {active && (
              <motion.span
                layoutId={`theme-${id}`}
                className="absolute inset-0 rounded-full bg-surface-3"
                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
              />
            )}
            <Icon className="relative size-3.5" strokeWidth={2} />
          </button>
        );
      })}
    </div>
  );
}
