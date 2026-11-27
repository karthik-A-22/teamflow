import { z } from 'zod';

import { isDateKey, todayUtc } from '../utils/leaves.utils';

export const applyLeaveSchema = z
  .object({
    leaveType: z.enum(['CASUAL', 'SICK', 'EARNED', 'UNPAID'], {
      error: 'Select a leave type',
    }),
    startDate: z.string().min(1, 'Select a start date'),
    endDate: z.string().min(1, 'Select an end date'),
    reason: z
      .string()
      .trim()
      .min(5, 'Reason must be at least 5 characters')
      .max(1000, 'Reason cannot exceed 1000 characters'),
  })
  .superRefine((values, ctx) => {
    const { startDate, endDate } = values;

    if (!isDateKey(startDate) || !isDateKey(endDate)) return;

    if (startDate < todayUtc()) {
      ctx.addIssue({
        code: 'custom',
        path: ['startDate'],
        message: 'Start date cannot be in the past',
      });
    }

    if (endDate < startDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date cannot be before the start date',
      });
    } else if (startDate.slice(0, 4) !== endDate.slice(0, 4)) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message:
          'Leave cannot span two calendar years. Submit separate requests.',
      });
    }
  });

export type ApplyLeaveFormValues = z.infer<typeof applyLeaveSchema>;