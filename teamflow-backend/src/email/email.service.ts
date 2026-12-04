
import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: nodemailer.Transporter | null;

  constructor() {
    const host = process.env.MAIL_HOST;
    const user = process.env.MAIL_USER;
    const password = process.env.MAIL_PASSWORD;
    const from = process.env.MAIL_FROM;

    if (!host || !user || !password || !from) {
      this.logger.warn(
        'SMTP is not configured. Email notifications are disabled.',
      );

      this.transporter = null;
      return;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.MAIL_PORT || 587),
      secure: process.env.MAIL_SECURE === 'true',
      auth: {
        user,
        pass: password,
      },
    });
  }

  async sendLeaveNotification(
    to: string,
    subject: string,
    message: string,
  ): Promise<void> {
    if (!this.transporter) {
      this.logger.warn(`Email skipped for ${to}: SMTP is not configured.`);
      return;
    }

    await this.transporter.sendMail({
      from: process.env.MAIL_FROM,
      to,
      subject,
      text: message,
      html: `<p>${this.escapeHtml(message)}</p>`,
    });
  }

  async sendHrAdminInvitation(
    to: string,
    firstName: string,
    organizationName: string,
    invitationUrl: string,
  ): Promise<void> {
    if (!this.transporter) {
      this.logger.warn(
        `HR Admin invitation skipped for ${to}: SMTP is not configured.`,
      );

      throw new Error('Email service is not configured.');
    }

    const safeName = this.escapeHtml(firstName);
    const safeOrganization = this.escapeHtml(organizationName);
    const safeUrl = this.escapeHtml(invitationUrl);

    await this.transporter.sendMail({
      from: process.env.MAIL_FROM,
      to,
      subject: `You're invited to manage ${organizationName} on TeamFlow`,
      text: `
Hello ${firstName},

You have been invited to become the HR Administrator of ${organizationName} on TeamFlow.

Set up your account using the following link:

${invitationUrl}

This invitation expires in 24 hours.

If you weren't expecting this invitation, please ignore this email.
    `.trim(),
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Welcome to TeamFlow</h2>

        <p>Hello ${safeName},</p>

        <p>
          You have been invited to become the HR Administrator
          of <strong>${safeOrganization}</strong>.
        </p>

        <p>Click below to set up your account password:</p>

        <p>
          <a
            href="${safeUrl}"
            style="
              display: inline-block;
              padding: 12px 24px;
              background: #2563eb;
              color: #ffffff;
              text-decoration: none;
              border-radius: 6px;
            "
          >
            Accept Invitation
          </a>
        </p>

        <p>This invitation expires in 24 hours.</p>

        <p>
          If you weren't expecting this invitation,
          you can safely ignore this email.
        </p>
      </div>
    `,
    });
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };

      return entities[char];
    });
  }
}
