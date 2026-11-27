import { BadRequestException } from '@nestjs/common';

export function normalizeDate(dateString: string): Date {
  // Accept date-only strings to avoid browser/server timezone shifts.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    throw new BadRequestException('Dates must use YYYY-MM-DD format');
  }

  const date = new Date(`${dateString}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== dateString
  ) {
    throw new BadRequestException('Invalid calendar date');
  }

  return date;
}

export function calculateWorkingDays(
  startDate: Date,
  endDate: Date,
  holidayDates: Date[] = [],
): number {
  const holidaySet = new Set(
    holidayDates.map((date) => date.toISOString().slice(0, 10)),
  );

  let totalDays = 0;
  const current = new Date(startDate);

  while (current <= endDate) {
    const day = current.getUTCDay();
    const dateKey = current.toISOString().slice(0, 10);

    const isWeekend = day === 0 || day === 6;
    const isHoliday = holidaySet.has(dateKey);

    if (!isWeekend && !isHoliday) {
      totalDays++;
    }

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return totalDays;
}