import {
  IsNotEmpty,
  IsString,
  MaxLength,
  Matches,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateOrganizationDto {

  @ApiProperty({
    example: 'ABC Technologies',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    example: 'abc.com',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(
    /^(?!-)[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i,
    { message: 'Please provide a valid domain' },
  )
  domain: string;
}