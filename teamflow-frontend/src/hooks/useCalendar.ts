
import { useQuery } from '@tanstack/react-query';

import { calendarApi } from '../features/calendar/calendar.api';

import type { CalendarQuery } from '../types/calendar.types';

export const calendarKeys = {
  all: ['calendar'] as const,

  leaves: (from: string, to: string) =>
    [...calendarKeys.all, 'leaves', from, to] as const,

  holidays: (from: string, to: string) =>
    [...calendarKeys.all, 'holidays', from, to] as const,
};

export const useCalendar = ({ from, to }: CalendarQuery) => {
  const leaveQuery = useQuery({
    queryKey: calendarKeys.leaves(from, to),
    queryFn: () => calendarApi.getLeaveEvents({ from, to }),
    staleTime: 30 * 1000,
  });

  const holidayQuery = useQuery({
    queryKey: calendarKeys.holidays(from, to),
    queryFn: () => calendarApi.getHolidays({ from, to }),
    staleTime: 10 * 60 * 1000,
  });

  return {
    leaveEvents: leaveQuery.data ?? [],
    holidays: holidayQuery.data ?? [],

    isLoading: leaveQuery.isLoading || holidayQuery.isLoading,

    isError: leaveQuery.isError || holidayQuery.isError,

    leaveError: leaveQuery.error,
    holidayError: holidayQuery.error,

    refetch: async () => {
      await Promise.all([
        leaveQuery.refetch(),
        holidayQuery.refetch(),
      ]);
    },
  };
};
