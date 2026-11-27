import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {

  @ApiProperty({
    example: 'ABC Technologies',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  organizationName: string;

  @ApiProperty({
    example: 'abc.com',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(
    /^(?!-)[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i,
  )
  organizationDomain: string;

  @ApiProperty({
    example: 'John',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName: string;

  @ApiProperty({
    example: 'Doe',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName: string;

  @ApiProperty({
    example: 'john@abc.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'StrongPassword@123',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}