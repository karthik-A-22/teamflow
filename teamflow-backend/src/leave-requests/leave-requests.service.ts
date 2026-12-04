import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';

import { InjectConnection, InjectModel } from '@nestjs/mongoose';

import { Connection, Model, Types } from 'mongoose';

import {
  LeaveRequest,
  LeaveRequestDocument,
  LeaveRequestStatus,
} from './schemas/leave-request.schema';

import {
  LeaveBalance,
  LeaveBalanceDocument,
} from '../leave-balances/schemas/leave-balance.schema';

import {
  LeavePolicy,
  LeavePolicyDocument,
} from '../leave-policies/schemas/leave-policy.schema';

import { User, UserDocument } from '../users/schemas/user.schema';

import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ReviewLeaveRequestDto } from './dto/review-leave-request.dto';
import { LeaveCalendarQueryDto } from './dto/leave-calendar-query.dto';

import { calculateWorkingDays, normalizeDate } from './utils/leave-days.util';

import { LeaveCalendarEvent } from './interfaces/leave-calendar-response.interface';

import { UserRole } from '../common/enums/user-role.enum';

import { endOfUtcDay, parseDateOnly } from '../common/utils/date.util';

import { HolidaysService } from '../holidays/holidays.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailQueueService } from '../email/email-queue.service';
import { NotificationType } from '../notifications/enums/notification-type.enum';

@Injectable()
export class LeaveRequestsService {
  constructor(
    @InjectModel(LeaveRequest.name)
    private readonly leaveRequestModel: Model<LeaveRequestDocument>,

    @InjectModel(LeaveBalance.name)
    private readonly leaveBalanceModel: Model<LeaveBalanceDocument>,

    @InjectModel(LeavePolicy.name)
    private readonly leavePolicyModel: Model<LeavePolicyDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectConnection()
    private readonly connection: Connection,

    private readonly holidaysService: HolidaysService,
    private readonly notificationsService: NotificationsService,
    private readonly emailQueueService: EmailQueueService,
  ) {}

  private readonly logger = new Logger(LeaveRequestsService.name);

  private async createNotificationSafely(input: {
    organizationId: string;
    recipientId: string;
    actorId: string;
    type: NotificationType;
    title: string;
    message: string;
    leaveRequestId: string;
  }): Promise<void> {
    try {
      await this.notificationsService.create(input);
    } catch (error) {
      this.logger.error(
        'Failed to create leave notification',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private async queueLeaveEmailSafely(input: {
    organizationId: string;
    recipientId: string;
    subject: string;
    message: string;
  }): Promise<void> {
    try {
      const recipient = await this.userModel
        .findOne({
          _id: this.toObjectId(input.recipientId, 'user'),
          organizationId: this.toObjectId(input.organizationId, 'organization'),
          status: 'ACTIVE',
        })
        .select('email')
        .exec();

      if (!recipient?.email) {
        this.logger.warn(
          `Email not queued: recipient ${input.recipientId} has no active email`,
        );
        return;
      }

      await this.emailQueueService.queueLeaveEmail({
        to: recipient.email,
        subject: input.subject,
        message: input.message,
      });
    } catch (error) {
      this.logger.error(
        'Failed to queue leave email',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  // ----------------------------------------
  // HELPERS
  // ----------------------------------------

  // Converts a string ID to an ObjectId once, so every query
  // (including $expr / transactions) compares ObjectId to ObjectId.
  private toObjectId(id: string, label: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`Invalid ${label}`);
    }

    return new Types.ObjectId(id);
  }

  // ----------------------------------------
  // EMPLOYEE: APPLY FOR LEAVE
  // ----------------------------------------

  async createLeaveRequest(
    organizationId: string,
    employeeId: string,
    dto: CreateLeaveRequestDto,
  ): Promise<LeaveRequestDocument> {
    const orgId = this.toObjectId(organizationId, 'organization');
    const empId = this.toObjectId(employeeId, 'user');

    const startDate = normalizeDate(dto.startDate);
    const endDate = normalizeDate(dto.endDate);

    if (startDate > endDate) {
      throw new BadRequestException('Start date cannot be after end date');
    }

    // Prevent applications for past dates.
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (startDate < today) {
      throw new BadRequestException('Cannot apply for leave on past dates');
    }

    const holidayDates = await this.holidaysService.getActiveDates(
      organizationId,
      startDate,
      endDate,
    );

    const totalDays = calculateWorkingDays(startDate, endDate, holidayDates);

    if (totalDays <= 0) {
      throw new BadRequestException(
        'Leave request must contain at least one working day',
      );
    }

    const session = await this.connection.startSession();

    try {
      const createdRequest = await session.withTransaction(async () => {
        const employee = await this.userModel
          .findOne({
            _id: empId,
            organizationId: orgId,
            status: 'ACTIVE',
          })
          .session(session);

        if (!employee) {
          throw new NotFoundException('Active employee not found');
        }

        if (!employee.managerId) {
          throw new BadRequestException(
            'Please contact HR. No reporting manager is assigned.',
          );
        }

        const managerId = employee.managerId;

        const manager = await this.userModel
          .findOne({
            _id: managerId,
            organizationId: orgId,
            status: 'ACTIVE',
            role: 'MANAGER',
          })
          .session(session);

        if (!manager) {
          throw new BadRequestException('Assigned manager is unavailable');
        }

        // Check the leave policy.
        const policy = await this.leavePolicyModel
          .findOne({
            organizationId: orgId,
            leaveType: dto.leaveType,
            isActive: true,
          })
          .session(session);

        if (!policy) {
          throw new BadRequestException(
            'No active policy exists for this leave type',
          );
        }

        if (
          policy.maxConsecutiveDays &&
          totalDays > policy.maxConsecutiveDays
        ) {
          throw new BadRequestException(
            `Maximum consecutive leave allowed is ${policy.maxConsecutiveDays} days`,
          );
        }

        // Enforce minimum notice period.
        const noticeDays = Math.floor(
          (startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (noticeDays < policy.minNoticeDays) {
          throw new BadRequestException(
            `This leave requires at least ${policy.minNoticeDays} days notice`,
          );
        }

        // Check for overlapping pending/approved requests.
        const overlappingRequest = await this.leaveRequestModel
          .findOne({
            organizationId: orgId,
            employeeId: empId,
            status: {
              $in: [LeaveRequestStatus.PENDING, LeaveRequestStatus.APPROVED],
            },
            startDate: { $lte: endDate },
            endDate: { $gte: startDate },
          })
          .session(session);

        if (overlappingRequest) {
          throw new BadRequestException(
            'You already have a pending or approved leave request for these dates',
          );
        }

        // Paid leave reserves balance immediately.
        if (policy.isPaid) {
          const leaveYear = startDate.getUTCFullYear();

          // A request cannot span two leave years.
          if (endDate.getUTCFullYear() !== leaveYear) {
            throw new BadRequestException(
              'Please split leave requests across different leave years',
            );
          }

          const balance = await this.leaveBalanceModel
            .findOne({
              organizationId: orgId,
              employeeId: empId,
              leaveType: dto.leaveType,
              leaveYear,
            })
            .session(session);

          if (!balance) {
            throw new BadRequestException(
              'Leave balance not initialized for this employee',
            );
          }

          // Atomic conditional update prevents overspending.
          const updatedBalance = await this.leaveBalanceModel.findOneAndUpdate(
            {
              _id: balance._id,
              organizationId: orgId,
              employeeId: empId,
              $expr: {
                $gte: [
                  {
                    $subtract: [
                      {
                        $add: ['$allocated', '$carryForward', '$adjusted'],
                      },
                      {
                        $add: ['$used', '$pending'],
                      },
                    ],
                  },
                  totalDays,
                ],
              },
            },
            {
              $inc: {
                pending: totalDays,
              },
            },
            {
              new: true,
              session,
            },
          );

          if (!updatedBalance) {
            throw new BadRequestException('Insufficient leave balance');
          }
        }

        const [request] = await this.leaveRequestModel.create(
          [
            {
              organizationId: orgId,
              employeeId: empId,
              managerId,
              leaveType: dto.leaveType,
              startDate,
              endDate,
              totalDays,
              reason: dto.reason,
              status: LeaveRequestStatus.PENDING,
              isPaid: policy.isPaid,
            },
          ],
          { session },
        );

        return request;
      });

      if (!createdRequest) {
        throw new BadRequestException('Unable to create leave request');
      }

      await this.createNotificationSafely({
        organizationId,
        recipientId: createdRequest.managerId.toString(),
        actorId: empId.toString(),
        type: NotificationType.LEAVE_APPLIED,
        title: 'New leave request',
        message: `A new ${createdRequest.leaveType.toLowerCase()} leave request has been submitted from ${createdRequest.startDate.toISOString().slice(0, 10)} to ${createdRequest.endDate.toISOString().slice(0, 10)}.`,
        leaveRequestId: createdRequest._id.toString(),
      });


      await this.queueLeaveEmailSafely({
        organizationId,
        recipientId: createdRequest.managerId.toString(),
        subject: 'New leave request submitted',
        message: `A new ${createdRequest.leaveType.toLowerCase()} leave request has been submitted.

      Leave period: ${createdRequest.startDate.toISOString().slice(0, 10)} to ${createdRequest.endDate.toISOString().slice(0, 10)}

      Please log in to TeamFlow to review the request.`,
      });


      return createdRequest;
    } finally {
      await session.endSession();
    }
  }

  // ----------------------------------------
  // EMPLOYEE: MY LEAVE REQUESTS
  // ----------------------------------------

  async getMyLeaveRequests(
    organizationId: string,
    employeeId: string,
  ): Promise<LeaveRequestDocument[]> {
    return this.leaveRequestModel
      .find({
        organizationId: this.toObjectId(organizationId, 'organization'),
        employeeId: this.toObjectId(employeeId, 'user'),
      })
      .sort({ createdAt: -1 })
      .exec();
  }

  // ----------------------------------------
  // MANAGER: TEAM APPROVAL INBOX
  // ----------------------------------------

  async getPendingApprovals(
    organizationId: string,
    reviewerId: string,
    reviewerRole: UserRole,
  ): Promise<LeaveRequestDocument[]> {
    const filter: Record<string, any> = {
      organizationId: this.toObjectId(organizationId, 'organization'),
      status: LeaveRequestStatus.PENDING,
    };

    if (reviewerRole === UserRole.MANAGER) {
      filter.managerId = this.toObjectId(reviewerId, 'manager');
    } else if (reviewerRole !== UserRole.HR_ADMIN) {
      throw new ForbiddenException('You cannot access the approval inbox');
    }

    return this.leaveRequestModel
      .find(filter)
      .populate('employeeId', 'firstName lastName email')
      .sort({ createdAt: 1 })
      .exec();
  }

  // ----------------------------------------
  // MANAGER / HR ADMIN: APPROVE REQUEST
  // ----------------------------------------

  async approveLeaveRequest(
    organizationId: string,
    reviewerId: string,
    reviewerRole: UserRole,
    requestId: string,
    dto: ReviewLeaveRequestDto,
  ): Promise<LeaveRequestDocument> {
    return this.reviewRequest(
      organizationId,
      reviewerId,
      reviewerRole,
      requestId,
      dto,
      LeaveRequestStatus.APPROVED,
    );
  }

  // ----------------------------------------
  // MANAGER / HR ADMIN: REJECT REQUEST
  // ----------------------------------------

  async rejectLeaveRequest(
    organizationId: string,
    reviewerId: string,
    reviewerRole: UserRole,
    requestId: string,
    dto: ReviewLeaveRequestDto,
  ): Promise<LeaveRequestDocument> {
    return this.reviewRequest(
      organizationId,
      reviewerId,
      reviewerRole,
      requestId,
      dto,
      LeaveRequestStatus.REJECTED,
    );
  }

  private async reviewRequest(
    organizationId: string,
    reviewerId: string,
    reviewerRole: UserRole,
    requestId: string,
    dto: ReviewLeaveRequestDto,
    newStatus: LeaveRequestStatus.APPROVED | LeaveRequestStatus.REJECTED,
  ): Promise<LeaveRequestDocument> {
    const orgId = this.toObjectId(organizationId, 'organization');
    const reviewerObjectId = this.toObjectId(reviewerId, 'reviewer');
    const reqId = this.toObjectId(requestId, 'leave request ID');

    if (
      reviewerRole !== UserRole.MANAGER &&
      reviewerRole !== UserRole.HR_ADMIN
    ) {
      throw new ForbiddenException('You cannot review leave requests');
    }

    const session = await this.connection.startSession();

    try {
      const reviewedRequest = await session.withTransaction(async () => {
        // Conditional update prevents double approval/rejection.
        const request = await this.leaveRequestModel.findOneAndUpdate(
          {
            _id: reqId,
            organizationId: orgId,
            status: LeaveRequestStatus.PENDING,
            ...(reviewerRole === UserRole.MANAGER
              ? { managerId: reviewerObjectId }
              : {}),
          },
          {
            $set: {
              status: newStatus,
              actionBy: reviewerObjectId,
              actionAt: new Date(),
              actionComment: dto.comment,
            },
          },
          {
            new: true,
            session,
          },
        );

        if (!request) {
          throw new NotFoundException(
            'Pending leave request not found or you are not authorized to review it',
          );
        }

        const policy = await this.leavePolicyModel
          .findOne({
            organizationId: orgId,
            leaveType: request.leaveType,
          })
          .session(session);

        if (!policy) {
          throw new BadRequestException('Leave policy not found');
        }

        // Unpaid leave does not change a balance.
        if (request.isPaid) {
          const balance = await this.leaveBalanceModel
            .findOne({
              organizationId: orgId,
              employeeId: request.employeeId,
              leaveType: request.leaveType,
              leaveYear: request.startDate.getUTCFullYear(),
            })
            .session(session);

          if (!balance) {
            throw new BadRequestException('Leave balance not found');
          }

          const update =
            newStatus === LeaveRequestStatus.APPROVED
              ? {
                  $inc: {
                    pending: -request.totalDays,
                    used: request.totalDays,
                  },
                }
              : {
                  $inc: {
                    pending: -request.totalDays,
                  },
                };

          const updatedBalance = await this.leaveBalanceModel.findOneAndUpdate(
            {
              _id: balance._id,
              organizationId: orgId,
              employeeId: request.employeeId,
              pending: { $gte: request.totalDays },
            },
            update,
            {
              new: true,
              session,
            },
          );

          if (!updatedBalance) {
            throw new BadRequestException(
              'Unable to update leave balance. Please contact HR.',
            );
          }
        }

        return request;
      });

      if (!reviewedRequest) {
        throw new BadRequestException('Unable to process leave request');
      }

      const isApproved = newStatus === LeaveRequestStatus.APPROVED;

      await this.createNotificationSafely({
        organizationId,
        recipientId: reviewedRequest.employeeId.toString(),
        actorId: reviewerObjectId.toString(),
        type: isApproved
          ? NotificationType.LEAVE_APPROVED
          : NotificationType.LEAVE_REJECTED,
        title: isApproved ? 'Leave approved' : 'Leave rejected',
        message: `Your ${reviewedRequest.leaveType.toLowerCase()} leave request from ${reviewedRequest.startDate.toISOString().slice(0, 10)} to ${reviewedRequest.endDate.toISOString().slice(0, 10)} has been ${isApproved ? 'approved' : 'rejected'}.${dto.comment ? ` Comment: ${dto.comment}` : ''}`,
        leaveRequestId: reviewedRequest._id.toString(),
      });


      await this.queueLeaveEmailSafely({
        organizationId,
        recipientId: reviewedRequest.employeeId.toString(),
        subject: isApproved
          ? 'Your leave request has been approved'
          : 'Your leave request has been rejected',
        message: `Your ${reviewedRequest.leaveType.toLowerCase()} leave request has been ${isApproved ? 'approved' : 'rejected'}.

      Leave period: ${reviewedRequest.startDate.toISOString().slice(0, 10)} to ${reviewedRequest.endDate.toISOString().slice(0, 10)}

      ${dto.comment ? `Manager comment: ${dto.comment}\n\n` : ''}Please log in to TeamFlow for more details.`,
      });


      return reviewedRequest;
    } finally {
      await session.endSession();
    }
  }

  // ----------------------------------------
  // EMPLOYEE: CANCEL PENDING REQUEST
  // ----------------------------------------

  async cancelLeaveRequest(
    organizationId: string,
    employeeId: string,
    requestId: string,
  ): Promise<LeaveRequestDocument> {
    const orgId = this.toObjectId(organizationId, 'organization');
    const empId = this.toObjectId(employeeId, 'user');
    const reqId = this.toObjectId(requestId, 'leave request ID');

    const session = await this.connection.startSession();

    try {
      const cancelledRequest = await session.withTransaction(async () => {
        const request = await this.leaveRequestModel.findOneAndUpdate(
          {
            _id: reqId,
            organizationId: orgId,
            employeeId: empId,
            status: LeaveRequestStatus.PENDING,
          },
          {
            $set: {
              status: LeaveRequestStatus.CANCELLED,
              actionBy: empId,
              actionAt: new Date(),
            },
          },
          {
            new: true,
            session,
          },
        );

        if (!request) {
          throw new NotFoundException('Pending leave request not found');
        }

        const policy = await this.leavePolicyModel
          .findOne({
            organizationId: orgId,
            leaveType: request.leaveType,
          })
          .session(session);

        if (!policy) {
          throw new BadRequestException('Leave policy not found');
        }

        if (policy.isPaid) {
          const balance = await this.leaveBalanceModel.findOneAndUpdate(
            {
              organizationId: orgId,
              employeeId: empId,
              leaveType: request.leaveType,
              leaveYear: request.startDate.getUTCFullYear(),
              pending: { $gte: request.totalDays },
            },
            {
              $inc: {
                pending: -request.totalDays,
              },
            },
            {
              new: true,
              session,
            },
          );

          if (!balance) {
            throw new BadRequestException(
              'Unable to release reserved leave balance',
            );
          }
        }

        return request;
      });

      if (!cancelledRequest) {
        throw new BadRequestException('Unable to cancel leave request');
      }

      await this.createNotificationSafely({
        organizationId,
        recipientId: cancelledRequest.managerId.toString(),
        actorId: empId.toString(),
        type: NotificationType.LEAVE_CANCELLED,
        title: 'Leave request cancelled',
        message: `An employee has cancelled their ${cancelledRequest.leaveType.toLowerCase()} leave request from ${cancelledRequest.startDate.toISOString().slice(0, 10)} to ${cancelledRequest.endDate.toISOString().slice(0, 10)}.`,
        leaveRequestId: cancelledRequest._id.toString(),
      });


      await this.queueLeaveEmailSafely({
        organizationId,
        recipientId: cancelledRequest.managerId.toString(),
        subject: 'Leave request cancelled',
        message: `An employee has cancelled their ${cancelledRequest.leaveType.toLowerCase()} leave request.

      Leave period: ${cancelledRequest.startDate.toISOString().slice(0, 10)} to ${cancelledRequest.endDate.toISOString().slice(0, 10)}

      Please log in to TeamFlow to view the cancellation.`,
      });


      return cancelledRequest;
    } finally {
      await session.endSession();
    }
  }

  // ----------------------------------------
  // LEAVE CALENDAR
  // ----------------------------------------

  async getLeaveCalendar(
    organizationId: string,
    requesterId: string,
    requesterRole: UserRole,
    query: LeaveCalendarQueryDto,
  ): Promise<LeaveCalendarEvent[]> {
    const from = parseDateOnly(query.from);
    const to = parseDateOnly(query.to);

    if (from > to) {
      throw new BadRequestException('From date cannot be after to date');
    }

    const filter: Record<string, unknown> = {
      organizationId: this.toObjectId(organizationId, 'organization'),
      status: {
        $in: [LeaveRequestStatus.PENDING, LeaveRequestStatus.APPROVED],
      },
      startDate: { $lte: endOfUtcDay(to) },
      endDate: { $gte: from },
    };

    if (requesterRole === UserRole.EMPLOYEE) {
      filter.employeeId = this.toObjectId(requesterId, 'user');
    } else if (requesterRole === UserRole.MANAGER) {
      filter.managerId = this.toObjectId(requesterId, 'manager');
    }
    // HR_ADMIN sees all organization requests.

    const requests = await this.leaveRequestModel
      .find(filter)
      .populate('employeeId', 'firstName lastName')
      .sort({ startDate: 1 })
      .exec();

    return requests.map((request) => {
      const employee = request.employeeId as unknown as {
        _id: Types.ObjectId;
        firstName: string;
        lastName: string;
      };

      return {
        id: request._id.toString(),
        employeeId: employee._id.toString(),
        employeeName: `${employee.firstName} ${employee.lastName}`,
        leaveType: request.leaveType,
        startDate: request.startDate.toISOString().slice(0, 10),
        endDate: request.endDate.toISOString().slice(0, 10),
        totalDays: request.totalDays,
        status: request.status,
      };
    });
  }
}