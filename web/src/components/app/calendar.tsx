'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { addDays, fmtMonth, sameDay, startOfDay, toISODate } from '@/lib/format';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function monthGrid(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: Array<Date | null> = Array.from({ length: offset }, () => null);
  for (let d = 1; d <= days; d++) cells.push(new Date(month.getFullYear(), month.getMonth(), d));
  while (cells.length % 7) cells.push(null);
  return cells;
}

export type Range = { start: Date | null; end: Date | null };

interface BaseProps {
  /** ISO dates (YYYY-MM-DD) that cannot be picked. */
  blocked?: Set<string>;
  minDate?: Date;
  months?: 1 | 2;
  className?: string;
}

interface RangeProps extends BaseProps {
  mode: 'range';
  value: Range;
  onChange: (next: Range) => void;
}

interface MultiProps extends BaseProps {
  mode: 'multi';
  value: Set<string>;
  onChange: (next: Set<string>) => void;
}

/** Month calendar. `range` picks a start/end that can't span blocked days; `multi` toggles days. */
export function Calendar(props: RangeProps | MultiProps) {
  const { blocked = new Set<string>(), minDate = startOfDay(new Date()), months = 1, className } = props;
  const [cursor, setCursor] = useState(() => {
    const base = props.mode === 'range' && props.value.start ? props.value.start : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [hover, setHover] = useState<Date | null>(null);

  const visible = useMemo(
    () => Array.from({ length: months }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth() + i, 1)),
    [cursor, months],
  );

  const spansBlocked = (a: Date, b: Date) => {
    for (let d = startOfDay(a); d <= b; d = addDays(d, 1)) if (blocked.has(toISODate(d))) return true;
    return false;
  };

  const click = (day: Date) => {
    const iso = toISODate(day);
    if (props.mode === 'multi') {
      const next = new Set(props.value);
      if (next.has(iso)) next.delete(iso);
      else next.add(iso);
      props.onChange(next);
      return;
    }
    if (blocked.has(iso)) return;
    const { start, end } = props.value;
    if (!start || (start && end) || day < start) props.onChange({ start: day, end: null });
    else if (spansBlocked(start, day)) props.onChange({ start: day, end: null });
    else props.onChange({ start, end: day });
  };

  const canPrev = cursor > new Date(minDate.getFullYear(), minDate.getMonth(), 1);

  return (
    <div className={cn('select-none', className)}>
      <div className={cn('grid gap-6', months === 2 && 'sm:grid-cols-2')}>
        {visible.map((month, mi) => (
          <div key={month.toISOString()}>
            <div className="mb-3 flex h-8 items-center justify-between">
              {mi === 0 ? (
                <button
                  type="button"
                  onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
                  disabled={!canPrev}
                  className="grid size-8 place-items-center rounded-full text-fg-2 hover:bg-surface-3 disabled:opacity-30"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="size-4" />
                </button>
              ) : (
                <span className="size-8 max-sm:hidden" />
              )}
              <p className="text-[14px] font-bold tracking-tight">{fmtMonth(month)}</p>
              {mi === visible.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
                  className="grid size-8 place-items-center rounded-full text-fg-2 hover:bg-surface-3"
                  aria-label="Next month"
                >
                  <ChevronRight className="size-4" />
                </button>
              ) : (
                <span className="size-8" />
              )}
            </div>
            <div className="grid grid-cols-7 text-center">
              {WEEKDAYS.map((d) => (
                <span key={d} className="pb-2 text-[10.5px] text-faint">
                  {d}
                </span>
              ))}
              {monthGrid(month).map((day, i) => {
                if (!day) return <span key={i} />;
                const iso = toISODate(day);
                const past = day < minDate;
                const isBlocked = blocked.has(iso);
                const today = sameDay(day, new Date());
                let selected = false;
                let inRange = false;
                let edgeStart = false;
                let edgeEnd = false;
                if (props.mode === 'multi') selected = props.value.has(iso);
                else {
                  const { start, end } = props.value;
                  const tail = end ?? (start && hover && hover > start && !spansBlocked(start, hover) ? hover : null);
                  edgeStart = Boolean(start && sameDay(day, start));
                  edgeEnd = Boolean(tail && sameDay(day, tail));
                  selected = edgeStart || Boolean(end && sameDay(day, end));
                  inRange = Boolean(start && tail && day > start && day < tail);
                }
                const disabled = past || (props.mode === 'range' && isBlocked);
                return (
                  <div
                    key={i}
                    className={cn(
                      'relative py-0.5',
                      inRange && 'bg-accent-soft',
                      edgeStart && (props.mode === 'range' && (props.value.end || hover)) && 'bg-gradient-to-r from-transparent from-50% to-accent-soft to-50%',
                      edgeEnd && !edgeStart && 'bg-gradient-to-l from-transparent from-50% to-accent-soft to-50%',
                    )}
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => click(day)}
                      onMouseEnter={() => setHover(day)}
                      onMouseLeave={() => setHover(null)}
                      className={cn(
                        'relative mx-auto grid size-9 place-items-center rounded-full text-[13.5px] transition-colors',
                        disabled && 'cursor-not-allowed text-faint',
                        isBlocked && 'text-faint line-through decoration-faint',
                        props.mode === 'multi' && isBlocked && !past && 'cursor-pointer',
                        !disabled && !selected && 'hover:bg-surface-3',
                        selected && 'bg-accent font-medium text-white',
                        props.mode === 'multi' && selected && 'bg-fg text-bg line-through decoration-bg/60',
                        edgeEnd && !selected && 'bg-accent/80 font-medium text-white',
                        today && !selected && 'font-bold text-accent',
                      )}
                    >
                      {day.getDate()}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
