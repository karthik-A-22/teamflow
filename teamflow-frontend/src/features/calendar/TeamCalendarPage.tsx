
import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from 'lucide-react';

import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';

import { useCalendar } from '../../hooks/useCalendar';

import type {
  CalendarLeaveEvent,
} from '../../types/calendar.types';

import CalendarGrid from './CalendarGrid';
import CalendarDetailsModal from './CalendarDetailsModal';
import { useAuth } from '../auth/AuthContext';

type CalendarItem = { type: 'LEAVE'; data: CalendarLeaveEvent }

const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const TeamCalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const [selectedItem, setSelectedItem] =
    useState<CalendarItem | null>(null);

  const { from, to } = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    return {
      from: formatDateKey(new Date(year, month, 1)),
      to: formatDateKey(new Date(year, month + 1, 0)),
    };
  }, [currentDate]);

  const {
    leaveEvents,
    holidays,
    isLoading,
    isError,
    leaveError,
    holidayError,
    refetch,
  } = useCalendar({ from, to });

  const { user } = useAuth();
  const showEmployeeName = user?.role !== 'EMPLOYEE';

  const monthLabel = currentDate.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const goToPreviousMonth = () => {
    setCurrentDate(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() - 1,
          1,
        ),
    );
  };

  const goToNextMonth = () => {
    setCurrentDate(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + 1,
          1,
        ),
    );
  };

  return (
    <div className="flex min-h-0 flex-col gap-2">
      {/* Compact page heading */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 shrink-0 text-blue-600" />

            <h1 className="text-xl font-bold text-gray-900">
              Team Calendar
            </h1>
          </div>

          <p className="mt-0.5 text-xs text-gray-500">
            View team leave schedules and holidays.
          </p>
        </div>
      </div>

      {/* Compact calendar toolbar */}
      <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousMonth}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <h2 className="min-w-[145px] text-center text-base font-semibold text-gray-900">
            {monthLabel}
          </h2>

          <Button
            variant="outline"
            size="sm"
            onClick={goToNextMonth}
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <Card>
          <CardContent className="flex min-h-48 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />

              <p className="mt-3 text-sm text-gray-500">
                Loading calendar...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error state */}
      {!isLoading && isError && (
        <Card>
          <CardContent className="flex min-h-48 flex-col items-center justify-center text-center">
            <p className="font-semibold text-gray-900">
              Unable to load calendar
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {leaveError instanceof Error
                ? leaveError.message
                : holidayError instanceof Error
                  ? holidayError.message
                  : 'Something went wrong while fetching calendar data.'}
            </p>

            <Button
              className="mt-4"
              onClick={() => void refetch()}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Calendar and compact legends */}
      {!isLoading && !isError && (
        <>
          <CalendarGrid
            currentDate={currentDate}
            leaveEvents={leaveEvents}
            holidays={holidays}
            showEmployeeName={showEmployeeName}
            onEventClick={(event) => {
              if (showEmployeeName) {
                setSelectedItem({ type: 'LEAVE', data: event });
              }
            }}
          />

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600">
            <LegendItem color="bg-blue-500" label="Casual" />
            <LegendItem color="bg-rose-500" label="Sick" />
            <LegendItem color="bg-violet-500" label="Earned" />
            <LegendItem color="bg-amber-500" label="Unpaid" />
            <LegendItem color="bg-emerald-500" label="Public Holiday" />
            <LegendItem color="bg-orange-500" label="Optional Holiday" />

            <span className="hidden h-4 border-l border-gray-200 sm:block" />

            <span className="flex items-center gap-1.5">
              <span className="h-3 w-5 rounded border-2 border-gray-400 border-solid" />
              Approved
            </span>

            <span className="flex items-center gap-1.5">
              <span className="h-3 w-5 rounded border-2 border-gray-400 border-dashed" />
              Pending
            </span>
          </div>
        </>
      )}

      {/* Details modal */}
      <CalendarDetailsModal
        open={selectedItem !== null}
        onClose={() => setSelectedItem(null)}
        item={selectedItem}
        showEmployeeName={showEmployeeName}
      />
    </div>
  );
};

interface LegendItemProps {
  color: string;
  label: string;
}

const LegendItem = ({ color, label }: LegendItemProps) => (
  <span className="flex items-center gap-1.5 whitespace-nowrap">
    <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
    {label}
  </span>
);

export default TeamCalendarPage;
