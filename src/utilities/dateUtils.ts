import { DayOfWeek } from '../types/fitness';

export function getTodayDayOfWeek(date = new Date()): DayOfWeek {
  const map: DayOfWeek[] = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  return map[date.getDay()];
}

export function toISODate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getGreeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatWeight(kg: number | null, unit: 'kg' | 'lb'): string {
  if (kg === null || Number.isNaN(kg)) return '—';
  const value = unit === 'lb' ? kg * 2.20462 : kg;
  return `${value % 1 === 0 ? value.toFixed(0) : value.toFixed(1)} ${unit}`;
}

export function formatDistance(km: number, unit: 'km' | 'mi'): string {
  const value = unit === 'mi' ? km * 0.621371 : km;
  return `${value.toFixed(1)} ${unit}`;
}
