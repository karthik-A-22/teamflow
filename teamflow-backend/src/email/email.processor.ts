import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';

import { EmailService } from './email.service';
import { LeaveEmailJob } from './email-queue.service';

@Processor('email')
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  constructor(private readonly emailService: EmailService) {
    super();
  }

  async process(job: Job<LeaveEmailJob>): Promise<void> {
    if (job.name !== 'send-leave-email') {
      throw new Error(`Unknown email job: ${job.name}`);
    }

    try {
      await this.emailService.sendLeaveNotification(
        job.data.to,
        job.data.subject,
        job.data.message,
      );

      this.logger.log(`Email sent successfully to ${job.data.to}`);
    } catch (error) {
      this.logger.error(
        `Failed to send email to ${job.data.to}`,
        error instanceof Error ? error.stack : String(error),
      );

      throw error; // BullMQ handles retries
    }
  }
}