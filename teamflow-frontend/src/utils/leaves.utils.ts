import { isAxiosError } from "axios";
import type { LeaveStatus, LeaveType } from "../types/leaves.types";

type BadgeVariant = "success" | "warning" | "danger" | "info" | "neutral";

export const leaveTypeLabels: Record<LeaveType, string> = {
  CASUAL: "Casual Leave",
  SICK: "Sick Leave",
  EARNED: "Earned Leave",
  UNPAID: "Unpaid Leave",
};

export const statusLabels: Record<LeaveStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

export const statusVariants: Record<LeaveStatus, BadgeVariant> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  CANCELLED: "neutral",
};

// Dates are stored as UTC midnight, so format in UTC
// to avoid showing the previous/next day.
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateRange(start: string, end: string): string {
  const from = formatDate(start);
  const to = formatDate(end);
  return from === to ? from : `${from} – ${to}`;
}

// Nest returns `message` as string or string[] (validation errors).
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return fallback;
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

export function isDateKey(value: string | undefined): value is string {
  return !!value && DATE_KEY.test(value);
}

// Backend compares against UTC midnight, so use UTC "today".
export function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function parseUtc(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

export function daysBetween(fromKey: string, toKey: string): number {
  return Math.floor(
    (parseUtc(toKey).getTime() - parseUtc(fromKey).getTime()) / 86_400_000,
  );
}

// Valid when both dates are set, end >= start, and same calendar year.
export function isValidRange(start?: string, end?: string): boolean {
  return (
    isDateKey(start) &&
    isDateKey(end) &&
    end >= start &&
    start.slice(0, 4) === end.slice(0, 4)
  );
}

// Mirrors backend calculateWorkingDays: excludes Sat/Sun + active holidays.
export function calculateWorkingDays(
  start: string,
  end: string,
  holidayKeys: string[],
): number {
  const holidays = new Set(holidayKeys);
  const current = parseUtc(start);
  const last = parseUtc(end);
  let total = 0;

  while (current <= last) {
    const day = current.getUTCDay();
    const key = current.toISOString().slice(0, 10);
    if (day !== 0 && day !== 6 && !holidays.has(key)) total++;
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return total;
}

// Local Date <-> 'YYYY-MM-DD' (used by the calendar, which works in local time)
export function dateToKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function keyToDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}
