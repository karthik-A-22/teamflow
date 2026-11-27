
import type {
  CalendarHoliday,
  CalendarLeaveEvent,
} from '../../types/calendar.types';

import CalendarEvent from './CalendarEvent';

interface CalendarGridProps {
  currentDate: Date;
  leaveEvents: CalendarLeaveEvent[];
  holidays: CalendarHoliday[];
  showEmployeeName: boolean;
  onEventClick: (event: CalendarLeaveEvent) => void;
}

interface CalendarDay {
  date: Date;
  dateString: string;
  isCurrentMonth: boolean;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const getCalendarDays = (currentDate: Date): CalendarDay[] => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Convert Sunday-first getDay() into Monday-first offset.
  const startingOffset = (firstDay.getDay() + 6) % 7;

  // Always render complete weeks.
  const totalCells =
    Math.ceil((startingOffset + lastDay.getDate()) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(year, month, 1 - startingOffset + index);

    return {
      date,
      dateString: formatDateKey(date),
      isCurrentMonth: date.getMonth() === month,
    };
  });
};

const holidayStyles: Record<string, string> = {
  PUBLIC: 'bg-emerald-100 text-emerald-700',
  OPTIONAL: 'bg-orange-100 text-orange-700',
};

const CalendarGrid = ({
  currentDate,
  leaveEvents,
  holidays,
  showEmployeeName,
  onEventClick,
}: CalendarGridProps) => {
  const days = getCalendarDays(currentDate);
  const todayString = formatDateKey(new Date());

  return (
    <div
      className="
      flex h-[clamp(340px,calc(100dvh-310px),560px)]
      min-h-0 flex-col overflow-hidden
      rounded-xl border border-gray-200 bg-white
      "
    >
      {/* Weekday headings */}
      <div className="grid shrink-0 grid-cols-7 border-b border-gray-200 bg-gray-50">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="px-1 py-2 text-center text-[11px] font-semibold text-gray-500 sm:text-xs"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar dates */}
      <div
        className="grid min-h-0 flex-1 grid-cols-7"
        style={{
          gridTemplateRows: `repeat(${days.length / 7}, minmax(0, 1fr))`,
        }}
      >
        {days.map((day, index) => {
          const isWeekend = day.date.getDay() === 0 || day.date.getDay() === 6;

          const dayEvents = isWeekend
            ? []
            : leaveEvents.filter(
                (event) =>
                  event.startDate <= day.dateString &&
                  event.endDate >= day.dateString,
              );

          const dayHolidays = holidays.filter(
            (holiday) =>
              holiday.date.slice(0, 10) === day.dateString && holiday.isActive,
          );

          const isToday = todayString === day.dateString;

          return (
            <div
              key={day.dateString}
              className={`
                flex min-h-0 min-w-0 flex-col overflow-hidden
                border-b border-r border-gray-100
                p-1 sm:p-1.5
                ${!day.isCurrentMonth ? "bg-gray-50/70" : "bg-white"}
                ${index % 7 === 6 ? "border-r-0" : ""}
              `}
            >
              {/* Date number */}
              <div className="mb-1 flex shrink-0 items-center justify-between">
                <span
                  className={`
                    flex h-6 w-6 items-center justify-center rounded-full
                    text-[11px] font-semibold
                    ${
                      isToday
                        ? "bg-blue-600 text-white"
                        : day.isCurrentMonth
                          ? "text-gray-800"
                          : "text-gray-400"
                    }
                  `}
                >
                  {day.date.getDate()}
                </span>

                {dayEvents.length > 0 && (
                  <span className="text-[9px] text-gray-400">
                    {dayEvents.length}
                  </span>
                )}
              </div>

              {/* Holidays */}
              <div className="mb-0.5 shrink-0 space-y-0.5">
                {dayHolidays.map((holiday) => (
                  <div
                    key={holiday._id}
                    title={`${holiday.name} (${holiday.type})`}
                    className={`block w-full truncate rounded px-1 py-0.5 text-left text-[13px] font-semibold ${
                      holidayStyles[holiday.type] ?? "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {holiday.type === "PUBLIC" ? "●" : "○"} {holiday.name}
                  </div>
                ))}
              </div>

              {/* Leave events */}
              <div className="min-h-0 space-y-0.5 overflow-hidden">
                {dayEvents.map((event) => (
                  <CalendarEvent
                    key={event.id}
                    event={event}
                    onClick={onEventClick}
                    showEmployeeName={showEmployeeName}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarGrid;
