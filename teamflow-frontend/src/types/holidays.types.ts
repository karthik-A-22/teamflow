
import type { HolidayType } from './calendar.types';

export interface Holiday {
  _id: string;
  name: string;
  date: string;
  type: HolidayType;
  description?: string;
  location?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateHolidayPayload {
  name: string;
  date: string;
  type: HolidayType;
  description?: string;
  location?: string;
}

export type UpdateHolidayPayload = Partial<CreateHolidayPayload>;
