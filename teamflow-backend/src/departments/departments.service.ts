
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MongoServerError } from 'mongodb';

import {
  Department,
  DepartmentDocument,
} from './schemas/department.schema';

import {
  User,
  UserDocument,
} from '../users/schemas/user.schema';

import { UserRole } from '../common/enums/user-role.enum';
import { UserStatus } from '../common/enums/user-status.enum';

import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { DepartmentQueryDto } from './dto/department-query.dto';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectModel(Department.name)
    private readonly departmentModel: Model<DepartmentDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  private validateId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid MongoDB ObjectId');
    }
  }

  private async validateDepartmentHead(
    organizationId: string,
    headId?: string,
  ) {
    if (!headId) return;

    this.validateId(headId);

    const head = await this.userModel
      .findOne({
        _id: new Types.ObjectId(headId),
        organizationId: new Types.ObjectId(organizationId),
        role: UserRole.MANAGER,
        status: UserStatus.ACTIVE,
      })
      .select('_id');

    if (!head) {
      throw new BadRequestException(
        'Department head must be an active manager in this organization',
      );
    }
  }

  async create(
    organizationId: string,
    dto: CreateDepartmentDto,
  ) {
    this.validateId(organizationId);

    await this.validateDepartmentHead(
      organizationId,
      dto.headId,
    );

    try {
      const department = await this.departmentModel.create({
        organizationId: new Types.ObjectId(organizationId),
        name: dto.name.trim(),
        code: dto.code.trim().toUpperCase(),
        description: dto.description?.trim(),
        headId: dto.headId
          ? new Types.ObjectId(dto.headId)
          : null,
      });

      return {
        message: 'Department created successfully',
        department,
      };
    } catch (error) {
      if (
        error instanceof MongoServerError &&
        error.code === 11000
      ) {
        throw new ConflictException(
          'Department code already exists in this organization',
        );
      }

      throw error;
    }
  }

  async findAll(
    organizationId: string,
    query: DepartmentQueryDto,
  ) {
    this.validateId(organizationId);

    const organizationObjectId = new Types.ObjectId(organizationId);

    const filter: Record<string, any> = {
      organizationId: organizationObjectId,
    };

    if (query.isActive !== undefined) {
      filter.isActive = query.isActive === 'true';
    }

    if (query.search?.trim()) {
      const escaped = query.search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { code: { $regex: escaped, $options: 'i' } },
      ];
    }

    return this.departmentModel.aggregate([
      {
        $match: filter,
      },
      {
        $lookup: {
          from: this.userModel.collection.name,
          let: {
            departmentId: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: ['$departmentId', '$$departmentId'],
                    },
                    {
                      $eq: ['$organizationId', organizationObjectId],
                    },
                    {
                      $eq: ['$role', UserRole.EMPLOYEE],
                    },
                    {
                      $eq: ['$status', UserStatus.ACTIVE],
                    },
                  ],
                },
              },
            },
            {
              $count: 'count',
            },
          ],
          as: 'employeeCountResult',
        },
      },
      {
        $lookup: {
          from: this.userModel.collection.name,
          let: {
            headId: '$headId',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: ['$_id', '$$headId'],
                    },
                    {
                      $eq: ['$organizationId', organizationObjectId],
                    },
                  ],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
              },
            },
          ],
          as: 'headId',
        },
      },
      {
        $addFields: {
          employeeCount: {
            $ifNull: [
              {
                $arrayElemAt: [
                  '$employeeCountResult.count',
                  0,
                ],
              },
              0,
            ],
          },
          headId: {
            $ifNull: [
              {
                $arrayElemAt: ['$headId', 0],
              },
              null,
            ],
          },
        },
      },
      {
        $project: {
          employeeCountResult: 0,
        },
      },
      {
        $sort: {
          name: 1,
        },
      },
    ]);
  }

  async findOne(
    organizationId: string,
    departmentId: string,
  ) {
    this.validateId(organizationId);
    this.validateId(departmentId);

    const organizationObjectId = new Types.ObjectId(organizationId);
    const departmentObjectId = new Types.ObjectId(departmentId);

    const results = await this.departmentModel.aggregate([
      {
        $match: {
          _id: departmentObjectId,
          organizationId: organizationObjectId,
        },
      },
      {
        $lookup: {
          from: this.userModel.collection.name,
          let: {
            departmentId: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: ['$departmentId', '$$departmentId'],
                    },
                    {
                      $eq: ['$organizationId', organizationObjectId],
                    },
                    {
                      $eq: ['$role', UserRole.EMPLOYEE],
                    },
                    {
                      $eq: ['$status', UserStatus.ACTIVE],
                    },
                  ],
                },
              },
            },
            {
              $count: 'count',
            },
          ],
          as: 'employeeCountResult',
        },
      },
      {
        $lookup: {
          from: this.userModel.collection.name,
          let: {
            headId: '$headId',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: ['$_id', '$$headId'],
                    },
                    {
                      $eq: ['$organizationId', organizationObjectId],
                    },
                  ],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
              },
            },
          ],
          as: 'headId',
        },
      },
      {
        $addFields: {
          employeeCount: {
            $ifNull: [
              {
                $arrayElemAt: [
                  '$employeeCountResult.count',
                  0,
                ],
              },
              0,
            ],
          },
          headId: {
            $ifNull: [
              {
                $arrayElemAt: ['$headId', 0],
              },
              null,
            ],
          },
        },
      },
      {
        $project: {
          employeeCountResult: 0,
        },
      },
    ]);

    if (!results.length) {
      throw new NotFoundException('Department not found');
    }

    return results[0];
  }

  async update(
    organizationId: string,
    departmentId: string,
    dto: UpdateDepartmentDto,
  ) {
    this.validateId(organizationId);
    this.validateId(departmentId);

    if (dto.headId !== undefined) {
      await this.validateDepartmentHead(
        organizationId,
        dto.headId,
      );
    }

    const updateData: Record<string, any> = {};

    if (dto.name !== undefined) {
      updateData.name = dto.name.trim();
    }

    if (dto.code !== undefined) {
      updateData.code = dto.code.trim().toUpperCase();
    }

    if (dto.description !== undefined) {
      updateData.description = dto.description.trim();
    }

    if (dto.headId !== undefined) {
      updateData.headId = dto.headId
        ? new Types.ObjectId(dto.headId)
        : null;
    }

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException(
        'No fields provided for update',
      );
    }

    try {
      const department = await this.departmentModel
        .findOneAndUpdate(
          {
            _id: new Types.ObjectId(departmentId),
            organizationId: new Types.ObjectId(organizationId),
          },
          {
            $set: updateData,
          },
          {
            new: true,
            runValidators: true,
          },
        )
        .lean();

      if (!department) {
        throw new NotFoundException('Department not found');
      }

      return {
        message: 'Department updated successfully',
        department,
      };
    } catch (error) {
      if (
        error instanceof MongoServerError &&
        error.code === 11000
      ) {
        throw new ConflictException(
          'Department code already exists in this organization',
        );
      }

      throw error;
    }
  }

  async updateStatus(
    organizationId: string,
    departmentId: string,
    isActive: boolean,
  ) {
    this.validateId(organizationId);
    this.validateId(departmentId);

    const department = await this.departmentModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(departmentId),
          organizationId: new Types.ObjectId(organizationId),
        },
        {
          $set: {
            isActive,
          },
        },
        {
          new: true,
          runValidators: true,
        },
      )
      .lean();

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    return {
      message: 'Department status updated successfully',
      department,
    };
  }

  async remove(
    organizationId: string,
    departmentId: string,
  ) {
    this.validateId(organizationId);
    this.validateId(departmentId);

    const department = await this.departmentModel.findOne({
      _id: new Types.ObjectId(departmentId),
      organizationId: new Types.ObjectId(organizationId),
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    const assignedUsers = await this.userModel.countDocuments({
      organizationId: new Types.ObjectId(organizationId),
      departmentId: new Types.ObjectId(departmentId),
    });

    if (assignedUsers > 0) {
      throw new ConflictException(
        'Cannot delete department while users are assigned. Reassign users first.',
      );
    }

    await department.deleteOne();

    return {
      message: 'Department deleted successfully',
    };
  }
}
