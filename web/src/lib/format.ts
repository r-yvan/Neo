import type { Money } from './types';

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1').replace(/\/$/, '');
export const API_ORIGIN = API_URL.replace(/\/api\/v\d+$/, '');

/** Reads a Prisma Decimal (string) or number safely. */
export function num(value: Money | null | undefined): number {
  if (value === null || value === undefined || value === '') return 0;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

const grouping = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export function rwf(value: Money | null | undefined, opts: { compact?: boolean } = {}) {
  const n = num(value);
  return `RWF ${opts.compact ? compact.format(n) : grouping.format(Math.round(n))}`;
}

export function groupNumber(value: number) {
  return grouping.format(value);
}

/* ------------------------------------------------------------------ dates */

/** Parses API dates. Date-only columns arrive as `YYYY-MM-DDT00:00:00.000Z`; keep them on the calendar day. */
export function parseDay(value: string | Date): Date {
  if (value instanceof Date) return value;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return new Date(value);
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, days: number) {
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  return next;
}

export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Inclusive number of rental days, matching BookingsService.rentalDays. */
export function rentalDays(start: Date | string, end: Date | string) {
  const a = startOfDay(parseDay(start));
  const b = startOfDay(parseDay(end));
  const diff = Math.round((b.getTime() - a.getTime()) / 86_400_000) + 1;
  return Math.max(1, diff);
}

const dayFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const dayYearFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const weekdayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
const monthShortFmt = new Intl.DateTimeFormat('en-GB', { month: 'short' });

export function fmtDay(value: string | Date) {
  return dayFmt.format(parseDay(value));
}
export function fmtDate(value: string | Date) {
  return dayYearFmt.format(typeof value === 'string' ? new Date(value) : value);
}
export function fmtCalendarDate(value: string | Date) {
  return dayYearFmt.format(parseDay(value));
}
export function fmtWeekday(value: string | Date) {
  return weekdayFmt.format(parseDay(value));
}
export function fmtTime(value: string | Date) {
  return timeFmt.format(typeof value === 'string' ? new Date(value) : value);
}
export function fmtMonth(d: Date) {
  return monthFmt.format(d);
}
export function fmtMonthShort(d: Date) {
  return monthShortFmt.format(d);
}

export function fmtRange(start: string | Date, end: string | Date) {
  const a = parseDay(start);
  const b = parseDay(end);
  if (sameDay(a, b)) return fmtCalendarDate(a);
  const sameYear = a.getFullYear() === b.getFullYear();
  return `${sameYear ? dayFmt.format(a) : dayYearFmt.format(a)} – ${dayYearFmt.format(b)}`;
}

export function timeAgo(value: string | Date) {
  const d = typeof value === 'string' ? new Date(value) : value;
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 45) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.round(h / 24);
  if (days < 7) return `${days}d ago`;
  return fmtDate(d);
}

/* ------------------------------------------------------------------ phone */

/** Accepts 078…, 78…, 250… or +250… and returns the API's 2507XXXXXXXX form (or null). */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('250')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  if (!/^7\d{8}$/.test(digits)) return null;
  return `250${digits}`;
}

/** 250780000003 → 078 000 0003 */
export function displayPhone(phone?: string | null) {
  if (!phone) return '';
  const d = phone.replace(/\D/g, '');
  const local = d.startsWith('250') ? `0${d.slice(3)}` : d;
  if (local.length !== 10) return phone;
  return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

/** 250780000003 → 078 ••• •003 */
export function maskPhone(phone?: string | null) {
  const shown = displayPhone(phone);
  if (shown.length !== 12) return shown;
  return `${shown.slice(0, 3)} ••• •${shown.slice(-3)}`;
}

/** Formats raw typing into 07X XXX XXXX as the user types. */
export function formatPhoneTyping(input: string) {
  const d = input.replace(/\D/g, '').slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)} ${d.slice(3)}`;
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
}

/* ------------------------------------------------------------------- misc */

export function initials(name?: string | null) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function firstName(name?: string | null) {
  return (name ?? '').trim().split(/\s+/)[0] ?? '';
}

/** Equipment images may be absolute URLs or `/uploads/…` paths. */
export function mediaUrl(src?: string | null) {
  if (!src) return null;
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return `${API_ORIGIN}${src.startsWith('/') ? '' : '/'}${src}`;
}

export function shortRef(id: string) {
  return `NEO-${id.replace(/-/g, '').slice(0, 6).toUpperCase()}`;
}

export function pluralize(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}
