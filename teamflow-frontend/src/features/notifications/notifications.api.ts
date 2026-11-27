import { api } from '../../lib/axios';

import type {
  NotificationsResponse,
  NotificationQuery,
} from '../../types/notifications.types';

export const getNotifications = async (
  params: NotificationQuery = {},
): Promise<NotificationsResponse> => {
  const response = await api.get<NotificationsResponse>(
    '/notifications',
    { params },
  );

  return response.data;
};

export const getUnreadCount = async (): Promise<number> => {
  const response = await api.get<number>(
    '/notifications/unread-count',
  );

  return response.data;
};

export const markNotificationAsRead = async (
  notificationId: string,
): Promise<void> => {
  await api.patch(
    `/notifications/${notificationId}/read`,
  );
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  await api.patch('/notifications/read-all');
};