
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

import type {
  CalendarHoliday,
  CalendarLeaveEvent,
} from '../../types/calendar.types';

type CalendarItem =
  | { type: 'LEAVE'; data: CalendarLeaveEvent }
  | { type: 'HOLIDAY'; data: CalendarHoliday };

interface CalendarDetailsModalProps {
  open: boolean;
  onClose: () => void;
  item: CalendarItem | null;
  showEmployeeName: boolean;
}

const formatDate = (dateString: string): string => {
  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const leaveTypeLabels: Record<string, string> = {
  CASUAL: 'Casual Leave',
  SICK: 'Sick Leave',
  EARNED: 'Earned Leave',
  UNPAID: 'Unpaid Leave',
};

const CalendarDetailsModal = ({
  open,
  onClose,
  item,
  showEmployeeName,
}: CalendarDetailsModalProps) => {
  if (!item) return null;

  const renderLeaveDetails = (event: CalendarLeaveEvent) => (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={event.status === 'APPROVED' ? 'success' : 'warning'}>
          {event.status}
        </Badge>

        <Badge variant="info">
          {leaveTypeLabels[event.leaveType] ?? event.leaveType}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {showEmployeeName && (
          <DetailItem label="Employee" value={event.employeeName} />
        )}

        <DetailItem
          label="Start Date"
          value={formatDate(event.startDate)}
        />

        <DetailItem
          label="End Date"
          value={formatDate(event.endDate)}
        />

        <DetailItem
          label="Total Days"
          value={`${event.totalDays} ${event.totalDays === 1 ? 'day' : 'days'}`}
        />
      </div>
    </>
  );

  const renderHolidayDetails = (holiday: CalendarHoliday) => (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={holiday.type === 'PUBLIC' ? 'success' : 'warning'}>
          {holiday.type === 'PUBLIC' ? 'Public Holiday' : 'Optional Holiday'}
        </Badge>

        <Badge variant={holiday.isActive ? 'success' : 'neutral'}>
          {holiday.isActive ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      <div className="space-y-4">
        <DetailItem label="Holiday Name" value={holiday.name} />
        <DetailItem label="Date" value={formatDate(holiday.date)} />

        {holiday.location && (
          <DetailItem label="Location" value={holiday.location} />
        )}

        {holiday.description && (
          <DetailItem label="Description" value={holiday.description} />
        )}
      </div>
    </>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item.type === 'LEAVE' ? 'Leave Information' : 'Holiday Information'}
      size="md"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-5">
        {item.type === 'LEAVE'
          ? renderLeaveDetails(item.data)
          : renderHolidayDetails(item.data)}
      </div>
    </Modal>
  );
};

interface DetailItemProps {
  label: string;
  value: string;
}

const DetailItem = ({ label, value }: DetailItemProps) => (
  <div className="min-w-0">
    <p className="text-xs font-medium text-gray-500">{label}</p>

    <p className="mt-1 break-words text-sm font-semibold text-gray-900">
      {value}
    </p>
  </div>
);

export default CalendarDetailsModal;
