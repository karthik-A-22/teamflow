import {
  IsBooleanString,
  IsOptional,
  IsString,
} from 'class-validator';

export class DepartmentQueryDto {
  @IsOptional()
  @IsBooleanString()
  isActive?: string;

  @IsOptional()
  @IsString()
  search?: string;
}