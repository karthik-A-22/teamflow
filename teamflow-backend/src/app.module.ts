import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import * as Joi from 'joi';

import { HealthModule } from './health/health.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { DepartmentsModule } from './departments/departments.module';
import { LeavePoliciesModule } from './leave-policies/leave-policies.module';
import { LeaveBalancesModule } from './leave-balances/leave-balances.module';
import { LeaveRequestsModule } from './leave-requests/leave-requests.module';
import { HolidaysModule } from './holidays/holidays.module';
import { NotificationsModule } from './notifications/notifications.module';
import { BullModule } from '@nestjs/bullmq';
import { EmailModule } from './email/email.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,

      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),

        PORT: Joi.number().port().default(3000),

        MONGODB_URI: Joi.string().required(),

        MONGODB_DATABASE: Joi.string().required(),

        FRONTEND_URL: Joi.string().uri().required(),

        JWT_ACCESS_SECRET: Joi.string().min(32).required(),

        JWT_ACCESS_EXPIRY: Joi.string().default('15m'),

        JWT_REFRESH_SECRET: Joi.string().min(32).required(),

        JWT_REFRESH_EXPIRY: Joi.string().default('7d'),
      }),
    }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
        dbName: config.getOrThrow<string>('MONGODB_DATABASE'),
        serverSelectionTimeoutMS: 10000,
      }),
    }),

    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => {
        const redisUrlString =
          configService.get<string>('REDIS_URL');

        if (!redisUrlString) {
          throw new Error(
            'REDIS_URL is missing in environment configuration',
          );
        }

        const redisUrl = new URL(redisUrlString);

        return {
          connection: {
            host: redisUrl.hostname,
            port: Number(redisUrl.port || 6379),
            username: decodeURIComponent(redisUrl.username),
            password: decodeURIComponent(redisUrl.password),
            tls: {},
            maxRetriesPerRequest: null,
          },
        };
      },
    }),
    HealthModule,
    OrganizationsModule,
    UsersModule,
    AuthModule,
    DepartmentsModule,
    LeavePoliciesModule,
    LeaveBalancesModule,
    LeaveRequestsModule,
    HolidaysModule,
    NotificationsModule,
    EmailModule,
  ],
})
export class AppModule {}