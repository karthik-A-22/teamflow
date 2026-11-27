import { IsMongoId } from 'class-validator';

export class AssignDepartmentDto {
  @IsMongoId()
  departmentId: string;
}