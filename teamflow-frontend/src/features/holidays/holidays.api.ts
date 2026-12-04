
import { api } from '../../lib/axios';

import type {
  Holiday,
  CreateHolidayPayload,
  UpdateHolidayPayload,
} from '../../types/holidays.types';

export const holidaysApi = {
  async getAll(from: string, to: string): Promise<Holiday[]> {
    const response = await api.get<Holiday[]>('/holidays', {
      params: { from, to },
    });

    return response.data;
  },

  async create(payload: CreateHolidayPayload): Promise<Holiday> {
    const response = await api.post<Holiday>('/holidays', payload);
    return response.data;
  },

  async update(
    holidayId: string,
    payload: UpdateHolidayPayload,
  ): Promise<Holiday> {
    const response = await api.patch<Holiday>(
      `/holidays/${holidayId}`,
      payload,
    );

    return response.data;
  },

  async updateStatus(
    holidayId: string,
    isActive: boolean,
  ): Promise<Holiday> {
    const response = await api.patch<Holiday>(
      `/holidays/${holidayId}/status`,
      { isActive },
    );

    return response.data;
  },
};
