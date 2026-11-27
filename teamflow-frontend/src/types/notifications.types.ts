export type NotificationType =
  | 'LEAVE_APPLIED'
  | 'LEAVE_APPROVED'
  | 'LEAVE_REJECTED'
  | 'LEAVE_CANCELLED';

export interface Notification {
  _id: string;
  organizationId: string;
  recipientId: string;
  actorId: string;
  type: NotificationType;
  title: string;
  message: string;
  leaveRequestId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface NotificationsResponse {
  data: Notification[];
  pagination: NotificationPagination;
  unreadCount: number;
}

export interface NotificationQuery {
  page?: number;
  limit?: number;
}