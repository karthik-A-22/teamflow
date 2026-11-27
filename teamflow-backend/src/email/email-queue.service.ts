import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

export interface LeaveEmailJob {
  to: string;
  subject: string;
  message: string;
}

@Injectable()
export class EmailQueueService {
  constructor(
    @InjectQueue('email')
    private readonly emailQueue: Queue<LeaveEmailJob>,
  ) {}

  async queueLeaveEmail(data: LeaveEmailJob): Promise<void> {
    await this.emailQueue.add('send-leave-email', data, {
      attempts: 5,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: 1000,
      removeOnFail: 5000,
    });
  }
}
