
import { useState } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '../../components/ui/Button';
import {
  Card,
  CardContent,
} from '../../components/ui/Card';

import { useNotifications } from '../../hooks/useNotifications';

const PAGE_SIZE = 10;

const formatNotificationDate = (date: string) => {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const NotificationsPage = () => {
  const [page, setPage] = useState(1);

  const {
    notifications,
    pagination,
    unreadCount,
    isLoading,
    isError,
    error,
    markAsRead,
    markAllAsRead,
    isMarkingAsRead,
    isMarkingAllAsRead,
  } = useNotifications({
    page,
    limit: PAGE_SIZE,
  });

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markAsRead(notificationId);
    } catch {
      toast.error('Unable to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Unable to mark all notifications as read');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="h-6 w-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">
              Notifications
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Stay updated on your leave requests and activities.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleMarkAllAsRead}
          disabled={unreadCount === 0 || isMarkingAllAsRead}
        >
          <CheckCheck className="mr-2 h-4 w-4" />
          Mark all as read
        </Button>
      </div>

      {/* Notification summary */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <span className="font-semibold text-gray-900">
          {unreadCount}
        </span>
        unread notifications
      </div>

      {/* Loading state */}
      {isLoading && (
        <Card>
          <CardContent className="flex min-h-48 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />
              <p className="mt-3 text-sm text-gray-500">
                Loading notifications...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error state */}
      {!isLoading && isError && (
        <Card>
          <CardContent className="flex min-h-48 flex-col items-center justify-center text-center">
            <p className="font-semibold text-gray-900">
              Unable to load notifications
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {error instanceof Error
                ? error.message
                : 'Something went wrong.'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {!isLoading && !isError && notifications.length === 0 && (
        <Card>
          <CardContent className="flex min-h-56 flex-col items-center justify-center text-center">
            <div className="rounded-full bg-gray-100 p-4">
              <Bell className="h-7 w-7 text-gray-400" />
            </div>
            <h2 className="mt-4 font-semibold text-gray-900">
              No notifications yet
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              You're all caught up. New updates will appear here.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Notification list */}
      {!isLoading && !isError && notifications.length > 0 && (
        <Card>
          <CardContent className="divide-y divide-gray-100 p-0">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`flex items-start gap-3 p-4 transition ${
                  notification.isRead
                    ? 'bg-white'
                    : 'bg-blue-50/50'
                }`}
              >
                <div
                  className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    notification.isRead
                      ? 'bg-gray-100 text-gray-500'
                      : 'bg-blue-100 text-blue-600'
                  }`}
                >
                  <Bell className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {notification.title}
                    </h3>

                    {!notification.isRead && (
                      <span className="h-2 w-2 rounded-full bg-blue-600" />
                    )}
                  </div>

                  <p className="mt-1 text-sm text-gray-600">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {formatNotificationDate(notification.createdAt)}
                  </p>
                </div>

                {!notification.isRead && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleMarkAsRead(notification._id)
                    }
                    disabled={isMarkingAsRead}
                    title="Mark as read"
                    aria-label="Mark notification as read"
                    className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-white hover:text-blue-600 disabled:opacity-50"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {!isLoading &&
        !isError &&
        pagination &&
        pagination.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {pagination.page} of {pagination.totalPages}
              <span className="hidden sm:inline">
                {' '}({pagination.total} notifications)
              </span>
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((previous) => previous - 1)}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((previous) => previous + 1)}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
    </div>
  );
};

export default NotificationsPage;
