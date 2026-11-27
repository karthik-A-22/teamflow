import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  Notification,
  NotificationDocument,
} from './schemas/notification.schema';

import { NotificationType } from './enums/notification-type.enum';
import { NotificationQueryDto } from './dto/notification-query.dto';

interface CreateNotificationInput {
  organizationId: string;
  recipientId: string;
  actorId: string;
  type: NotificationType;
  title: string;
  message: string;
  leaveRequestId?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel:
      Model<NotificationDocument>,
  ) {}

  async create(
    input: CreateNotificationInput,
  ): Promise<void> {
    await this.notificationModel.create({
      organizationId: new Types.ObjectId(input.organizationId),
      recipientId: new Types.ObjectId(input.recipientId),
      actorId: new Types.ObjectId(input.actorId),
      type: input.type,
      title: input.title,
      message: input.message,
      leaveRequestId: input.leaveRequestId
        ? new Types.ObjectId(input.leaveRequestId)
        : null,
    });
  }

  async findMyNotifications(
    organizationId: string,
    recipientId: string,
    query: NotificationQueryDto,
  ) {
    const filter = {
      organizationId: new Types.ObjectId(organizationId),
      recipientId: new Types.ObjectId(recipientId),
    };

    const skip = (query.page - 1) * query.limit;

    const [data, total, unreadCount] = await Promise.all([
      this.notificationModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .lean(),

      this.notificationModel.countDocuments(filter),

      this.notificationModel.countDocuments({
        ...filter,
        isRead: false,
      }),
    ]);

    return {
      data,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
      unreadCount,
    };
  }

  async getUnreadCount(
    organizationId: string,
    recipientId: string,
  ): Promise<number> {
    return this.notificationModel.countDocuments({
      organizationId: new Types.ObjectId(organizationId),
      recipientId: new Types.ObjectId(recipientId),
      isRead: false,
    });
  }

  async markAsRead(
    organizationId: string,
    recipientId: string,
    notificationId: string,
  ): Promise<void> {
    const result = await this.notificationModel.updateOne(
      {
        _id: new Types.ObjectId(notificationId),
        organizationId: new Types.ObjectId(organizationId),
        recipientId: new Types.ObjectId(recipientId),
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
    );

    if (result.matchedCount === 0) {
      throw new NotFoundException(
        'Notification not found',
      );
    }
  }

  async markAllAsRead(
    organizationId: string,
    recipientId: string,
  ): Promise<void> {
    await this.notificationModel.updateMany(
      {
        organizationId: new Types.ObjectId(organizationId),
        recipientId: new Types.ObjectId(recipientId),
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
    );
  }
}