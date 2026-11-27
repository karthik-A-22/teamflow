
import { memo, useCallback, useMemo, type CSSProperties } from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';

import {
  dateToKey,
  isDateKey,
  keyToDate,
  todayUtc,
} from '../../utils/leaves.utils';

interface LeaveCalendarProps {
  start: string;
  end: string;
  holidayKeys: string[];
  occupiedKeys: string[];
  onChange: (start: string, end: string) => void;
}

const calendarStyle = {
  '--rdp-accent-color': '#4F46E5',
  '--rdp-accent-background-color': '#EEF2FF',
  '--rdp-day-width': '38px',
  '--rdp-day-height': '38px',
  '--rdp-day_button-width': '36px',
  '--rdp-day_button-height': '36px',
  margin: 0,
} as CSSProperties;

const modifiersStyles = {
  holiday: { textDecoration: 'line-through' },
};

function LeaveCalendar({
  start,
  end,
  holidayKeys,
  occupiedKeys,
  onChange,
}: LeaveCalendarProps) {
  const minKey = useMemo(() => todayUtc(), []);
  const lastYear = useMemo(() => new Date().getFullYear() + 1, []);

  const holidaySet = useMemo(() => new Set(holidayKeys), [holidayKeys]);
  const occupiedSet = useMemo(() => new Set(occupiedKeys), [occupiedKeys]);

  const holidayDates = useMemo(
    () => holidayKeys.map(keyToDate),
    [holidayKeys],
  );

  const pickingEnd = isDateKey(start) && !isDateKey(end);

  const isDisabled = useCallback(
    (date: Date): boolean => {
      const day = date.getDay();
      if (day === 0 || day === 6) return true;

      const key = dateToKey(date);

      if (key < minKey) return true;
      if (holidaySet.has(key)) return true;
      if (occupiedSet.has(key)) return true;

      if (pickingEnd) {
        if (key < start) return true;
        if (key.slice(0, 4) !== start.slice(0, 4)) return true;

        // Prevent selecting a range that crosses existing leave dates.
        const crossesOccupiedDate = occupiedKeys.some(
          (occupiedKey) => occupiedKey > start && occupiedKey < key,
        );

        if (crossesOccupiedDate) return true;
      }

      return false;
    },
    [
      minKey,
      holidaySet,
      occupiedSet,
      occupiedKeys,
      pickingEnd,
      start,
    ],
  );

  const handleDayClick = useCallback(
    (date: Date) => {
      if (isDisabled(date)) return;

      const key = dateToKey(date);

      if (pickingEnd) {
        onChange(start, key);
      } else {
        onChange(key, '');
      }
    },
    [isDisabled, pickingEnd, start, onChange],
  );

  const selected = useMemo(
    () => ({
      from: isDateKey(start) ? keyToDate(start) : undefined,
      to: isDateKey(end) ? keyToDate(end) : undefined,
    }),
    [start, end],
  );

  const modifiers = useMemo(
    () => ({ holiday: holidayDates }),
    [holidayDates],
  );

  return (
    <DayPicker
      mode="range"
      selected={selected}
      onDayClick={handleDayClick}
      disabled={isDisabled}
      modifiers={modifiers}
      modifiersStyles={modifiersStyles}
      defaultMonth={keyToDate(isDateKey(start) ? start : minKey)}
      startMonth={keyToDate(minKey)}
      endMonth={new Date(lastYear, 11, 31)}
      style={calendarStyle}
    />
  );
}

export default memo(LeaveCalendar);
