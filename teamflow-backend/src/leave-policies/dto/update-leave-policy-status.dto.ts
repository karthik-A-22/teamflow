import { IsBoolean } from 'class-validator';

export class UpdateLeavePolicyStatusDto {
  @IsBoolean()
  isActive: boolean;
}