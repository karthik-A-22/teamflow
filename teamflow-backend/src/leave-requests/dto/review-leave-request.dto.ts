import {
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class ReviewLeaveRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  comment?: string;
}