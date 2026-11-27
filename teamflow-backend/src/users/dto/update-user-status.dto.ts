import {
  IsEnum,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { UserStatus } from '../../common/enums/user-status.enum';

export class UpdateUserStatusDto {

  @ApiProperty({
    enum: UserStatus,
    example: UserStatus.INACTIVE,
  })
  @IsEnum(UserStatus)
  status: UserStatus;
}