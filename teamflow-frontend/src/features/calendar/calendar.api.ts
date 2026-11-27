
import { api } from '../../lib/axios';

import type {
  CalendarLeaveEvent,
  CalendarHoliday,
  CalendarQuery,
} from '../../types/calendar.types';

export const calendarApi = {
  getLeaveEvents: async (
    params: CalendarQuery,
  ): Promise<CalendarLeaveEvent[]> => {
    const response = await api.get<CalendarLeaveEvent[]>(
      '/leave-requests/calendar',
      { params },
    );

    return response.data;
  },

  getHolidays: async (
    params: CalendarQuery,
  ): Promise<CalendarHoliday[]> => {
    const response = await api.get<CalendarHoliday[]>(
      '/holidays',
      {
        params: {
          ...params,
          isActive: true,
        },
      },
    );

    return response.data;
  },
};
