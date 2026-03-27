import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsEnum } from 'class-validator';
import { Role } from '../../../lib/common/enum';

export class GetUsersWithTokensQueryDto {
  @ApiProperty({
    description: 'Filter by user role',
    enum: Role,
    required: false,
  })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}

