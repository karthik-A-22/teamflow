
import type { CalendarLeaveEvent } from '../../types/calendar.types';

interface CalendarEventProps {
  event: CalendarLeaveEvent;
  onClick: (event: CalendarLeaveEvent) => void;
  showEmployeeName: boolean;
}

const leaveTypeStyles: Record<string, string> = {
  CASUAL: 'bg-blue-100 text-blue-700 border-blue-200',
  SICK: 'bg-rose-100 text-rose-700 border-rose-200',
  EARNED: 'bg-violet-100 text-violet-700 border-violet-200',
  UNPAID: 'bg-amber-100 text-amber-700 border-amber-200',
};

const statusStyles: Record<string, string> = {
  PENDING: 'border-dashed',
  APPROVED: 'border-solid',
};

const CalendarEvent = ({
  event,
  onClick,
  showEmployeeName,
}: CalendarEventProps) => {
  const leaveStyle =
    leaveTypeStyles[event.leaveType] ??
    "bg-gray-100 text-gray-700 border-gray-200";

  const statusStyle = statusStyles[event.status] ?? "border-solid";

  const eventContent = (
    <>
      {showEmployeeName && (
        <span className="block truncate">{event.employeeName}</span>
      )}

      <span className="block truncate">{event.leaveType}</span>
    </>
  );

  const className = `
    w-full truncate rounded border px-1 py-0.5
    text-left text-[13px] font-medium
    ${leaveStyle} ${statusStyle}
    ${showEmployeeName ? "cursor-pointer hover:brightness-95" : "cursor-default"}
  `;

  if (!showEmployeeName) {
    return (
      <div title={event.leaveType} className={className}>
        {eventContent}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick(event)}
      title={`${event.employeeName} - ${event.leaveType} (${event.status})`}
      className={`${className} transition focus:outline-none focus:ring-2 focus:ring-blue-500`}
    >
      {eventContent}
    </button>
  );
};

export default CalendarEvent;
