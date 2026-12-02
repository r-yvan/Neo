'use client';

import { BarChart3, Table2 } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export interface Bar {
  key: string;
  label: string;
  /** Long label for tooltips and the table, e.g. "November 2026". */
  full: string;
  value: number;
}

function niceCeil(max: number) {
  if (max <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(max));
  const n = max / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const full = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/**
 * Single-series column chart (dataviz spec): columns capped at 24px with a 4px
 * rounded cap and square baseline, hairline solid grid, one direct label on the
 * peak, a per-column hover/focus tooltip whose hit target is the whole slot,
 * and a table view. No legend: the card title names the series.
 */
export function ColumnChart({
  title,
  subtitle,
  data,
  unit = 'RWF',
  empty = 'Nothing to show yet.',
}: {
  title: string;
  subtitle?: string;
  data: Bar[];
  unit?: string;
  empty?: string;
}) {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(0, ...data.map((d) => d.value));
  const ceil = niceCeil(max);
  const ticks = [ceil, ceil / 2, 0];
  const peak = max > 0 ? data.findIndex((d) => d.value === max) : -1;
  const allZero = max === 0;
  const tickLabel = (n: number) => (ceil >= 10_000 ? compact.format(n) : full.format(n));

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-bold">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[12.5px] text-muted">{subtitle}</p>}
        </div>
        <div className="flex rounded-lg border border-line p-0.5" role="group" aria-label="Chart view">
          {(
            [
              ['chart', BarChart3, 'Chart'],
              ['table', Table2, 'Table'],
            ] as const
          ).map(([v, Icon, label]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-pressed={view === v}
              aria-label={`${label} view`}
              className={cn('grid size-7 place-items-center rounded-full transition-colors', view === v ? 'bg-surface-3 text-fg' : 'text-faint hover:text-fg-2')}
            >
              <Icon className="size-3.5" />
            </button>
          ))}
        </div>
      </div>

      {view === 'table' ? (
        <table className="mt-5 w-full text-[13.5px]">
          <thead>
            <tr className="text-left text-[12px] text-muted">
              <th className="pb-2 font-medium">Month</th>
              <th className="pb-2 text-right font-medium">{unit}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.map((d) => (
              <tr key={d.key}>
                <td className="py-2">{d.full}</td>
                <td className="py-2 text-right font-medium">{full.format(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="mt-6 flex gap-3">
          <div className="relative flex h-[200px] w-10 shrink-0 flex-col justify-between text-right" aria-hidden>
            {ticks.map((t, i) => (
              <span key={i} className="-translate-y-1/2 text-[11px] leading-none text-faint first:translate-y-0 last:translate-y-0">
                {tickLabel(t)}
              </span>
            ))}
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="relative h-[200px]">
              {ticks.map((_, i) => (
                <span key={i} className="absolute inset-x-0 h-px bg-line" style={{ top: `${(i / (ticks.length - 1)) * 100}%` }} aria-hidden />
              ))}
              {allZero && (
                <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[13px] text-muted">{empty}</p>
              )}
              <div className="absolute inset-0 flex">
                {data.map((d, i) => {
                  const pct = (d.value / ceil) * 100;
                  const isActive = active === i;
                  return (
                    <button
                      key={d.key}
                      className="group relative flex h-full flex-1 items-end justify-center outline-none"
                      onPointerEnter={() => setActive(i)}
                      onPointerLeave={() => setActive(null)}
                      onFocus={() => setActive(i)}
                      onBlur={() => setActive(null)}
                      aria-label={`${d.full}: ${unit} ${full.format(d.value)}`}
                    >
                      {isActive && <span className="absolute inset-x-1 inset-y-0 rounded-lg bg-surface-3/60" aria-hidden />}
                      <span
                        className={cn('relative w-[min(24px,60%)] rounded-full bg-accent transition-[height,opacity] duration-500', isActive && 'opacity-80')}
                        style={{ height: d.value > 0 ? `max(${pct}%, 3px)` : 0 }}
                      />
                      {i === peak && !isActive && (
                        <span
                          className="absolute left-1/2 -translate-x-1/2 text-[11px] font-medium text-fg-2"
                          style={{ bottom: `calc(${pct}% + 6px)` }}
                        >
                          {compact.format(d.value)}
                        </span>
                      )}
                      {isActive && (
                        <span
                          className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border border-line bg-surface px-3 py-2 text-left shadow-pop"
                          style={{ bottom: `calc(${Math.min(pct, 70)}% + 10px)` }}
                        >
                          <span className="block text-[14px] font-bold text-fg">
                            {unit} {full.format(d.value)}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-muted">
                            <span className="h-0.5 w-3 rounded-full bg-accent" /> {d.full}
                          </span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-2 flex" aria-hidden>
              {data.map((d, i) => (
                <span key={d.key} className={cn('flex-1 text-center text-[11.5px]', active === i ? 'text-fg' : 'text-faint')}>
                  {d.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  icon,
  href,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  href?: string;
}) {
  const body = (
    <div className="h-full rounded-2xl border border-line bg-surface p-5 shadow-card transition-colors hover:border-line-strong">
      <div className="flex items-center justify-between">
        <p className="text-[12.5px] text-muted">{label}</p>
        {icon && <span className="text-faint">{icon}</span>}
      </div>
      <div className="mt-2 text-[24px] font-light leading-none tracking-[-0.07em]">{value}</div>
      {hint && <p className="mt-2 text-[12px] text-muted">{hint}</p>}
    </div>
  );
  return href ? (
    <a href={href} className="block rounded-2xl">
      {body}
    </a>
  ) : (
    body
  );
}
