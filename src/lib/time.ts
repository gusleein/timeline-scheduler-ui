import type { Status, ZoomMode } from '../api/types';

export const HOUR = 3_600_000;
export const MOSCOW_OFFSET = 3 * HOUR;
export const TZ = 'Europe/Moscow';

export function startOfMoscowDay(date: Date): Date {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return new Date(Date.UTC(get('year'), get('month') - 1, get('day')) - MOSCOW_OFFSET);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * HOUR);
}

export function hoursBetween(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / HOUR;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: TZ,
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatDateLong(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatDateTime(date: Date): string {
  return `${formatDate(date)}, ${formatTime(date)}`;
}

export function formatDuration(start: Date, end: Date): string {
  const minutes = Math.max(0, Math.round((end.getTime() - start.getTime()) / 60_000));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const decimal = (minutes / 60).toFixed(2);
  return `${hours}:${String(rest).padStart(2, '0')} (${decimal})`;
}

export function formatRange(from: Date, to: Date): string {
  return `${formatDate(from)} — ${formatDate(to)}`;
}

export function statusLabel(status: Status): string {
  switch (status) {
    case 'planned':
      return 'Запланировано';
    case 'in_progress':
      return 'В работе';
    case 'done':
      return 'Выполнено';
    case 'cancelled':
      return 'Отменено';
    case 'partially_done':
      return 'Завершено частично';
  }
}

export function pxPerHour(zoom: ZoomMode): number {
  switch (zoom) {
    case 'hour':
      return 120;
    case 'day':
      return 8;
    default:
      return 40;
  }
}

export interface AxisTick {
  time: Date;
  x: number;
  label: string;
  major: boolean;
}

export function buildTicks(from: Date, to: Date, zoom: ZoomMode): AxisTick[] {
  const px = pxPerHour(zoom);
  const ticks: AxisTick[] = [];
  const stepHours = zoom === 'hour' ? 1 : zoom === '6h' ? 6 : 24;
  const start = new Date(from);
  const moscowHour = (d: Date) =>
    Number(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: TZ,
        hour: '2-digit',
        hour12: false,
      }).format(d),
    );
  const hours = moscowHour(start);
  const remainder = hours % stepHours;
  if (remainder !== 0) {
    start.setTime(start.getTime() + (stepHours - remainder) * HOUR);
  }
  for (let t = start.getTime(); t <= to.getTime(); t += stepHours * HOUR) {
    const time = new Date(t);
    const x = ((t - from.getTime()) / HOUR) * px;
    const h = moscowHour(time);
    const label =
      zoom === 'day'
        ? formatDate(time)
        : zoom === 'hour'
          ? formatTime(time)
          : `${String(h).padStart(2, '0')}:00`;
    const major = zoom === 'day' || h === 0 || (zoom === 'hour' && h % 6 === 0);
    ticks.push({ time, x, label, major });
  }
  return ticks;
}

export function dayMarkers(from: Date, to: Date, px: number): Array<{ x: number; width: number; label: string; weekend: boolean }> {
  const out: Array<{ x: number; width: number; label: string; weekend: boolean }> = [];
  let cursor = startOfMoscowDay(from);
  if (cursor.getTime() < from.getTime()) cursor = addDays(cursor, 1);
  while (cursor.getTime() < to.getTime()) {
    const next = addDays(cursor, 1);
    const x = ((cursor.getTime() - from.getTime()) / HOUR) * px;
    const width = ((next.getTime() - cursor.getTime()) / HOUR) * px;
    const weekday = new Intl.DateTimeFormat('ru-RU', { timeZone: TZ, weekday: 'short' }).format(cursor);
    const weekend = weekday === 'сб' || weekday === 'вс';
    out.push({ x, width, label: formatDateLong(cursor), weekend });
    cursor = next;
  }
  return out;
}
