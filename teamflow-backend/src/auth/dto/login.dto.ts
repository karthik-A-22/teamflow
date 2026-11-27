
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    example: 'john@abc.com',
    description: 'Registered work email address',
  })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(254)
  email: string;

  @ApiProperty({
    example: 'StrongPassword@123',
    description: 'Account password',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  password: string;
}
