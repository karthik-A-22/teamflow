import { UserRole } from '../../common/enums/user-role.enum';

export interface JwtPayload {
  sub: string;
  organizationId: string;
  role: UserRole;
}