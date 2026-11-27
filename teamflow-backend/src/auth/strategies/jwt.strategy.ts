import { Injectable, UnauthorizedException } from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';

import { ExtractJwt, Strategy } from 'passport-jwt';

import { ConfigService } from '@nestjs/config';

import { InjectModel } from '@nestjs/mongoose';

import { Model, Types } from 'mongoose';

import {
  User,
  UserDocument,
} from '../../users/schemas/user.schema';

import {
  Organization,
  OrganizationDocument,
} from '../../organizations/schemas/organization.schema';

import { JwtPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {

  constructor(
    configService: ConfigService,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(Organization.name)
    private readonly organizationModel: Model<OrganizationDocument>,
  ) {

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey: configService.getOrThrow<string>(
        'JWT_ACCESS_SECRET',
      ),
    });
  }

  async validate(payload: JwtPayload) {

    if (
      !Types.ObjectId.isValid(payload.sub) ||
      !Types.ObjectId.isValid(payload.organizationId)
    ) {
      throw new UnauthorizedException('Invalid token');
    }

    const user = await this.userModel.findOne({
      _id: new Types.ObjectId(payload.sub),
      organizationId: new Types.ObjectId(payload.organizationId),
      status: 'ACTIVE',
    }).select('_id organizationId firstName lastName email role');

    if (!user) {
      throw new UnauthorizedException(
        'User is inactive or does not exist',
      );
    }

    const organization = await this.organizationModel.findOne({
      _id: payload.organizationId,
      status: 'ACTIVE',
    }).select('_id');

    if (!organization) {
      throw new UnauthorizedException(
        'Organization is inactive',
      );
    }

    return {
      userId: user._id.toString(),
      organizationId: user.organizationId.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    };
  }
}