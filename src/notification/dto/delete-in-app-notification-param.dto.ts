import { IsMongoId } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DeleteInAppNotificationParamDto {
  @ApiProperty({
    description: 'In-app notification id (Mongo ObjectId)',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId()
  notificationId: string;
}

