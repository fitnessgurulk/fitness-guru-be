import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsObject, IsMongoId } from 'class-validator';

export class SendNotificationToDeviceDto {
  @ApiProperty({
    description: 'Device token to send notification to',
    example: 'fGhJkLmNoPqRsTuVwXyZ1234567890',
  })
  @IsNotEmpty()
  @IsString()
  deviceToken: string;

  @ApiProperty({
    description: 'Notification title',
    example: 'New Workout Assigned',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Notification body',
    example: 'You have been assigned a new workout plan',
  })
  @IsNotEmpty()
  @IsString()
  body: string;

  @ApiProperty({
    description: 'Additional data payload',
    example: { workoutId: '123', type: 'workout' },
    required: false,
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, string>;

  @ApiProperty({
    description: 'Image URL for notification',
    example: 'https://example.com/image.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({
    description:
      'If set, saves this notification to that client\'s in-app list (client Mongo _id). Recommended when testing send-to-device so the Notifications tab shows the item.',
    example: '507f1f77bcf86cd799439011',
  })
  @IsOptional()
  @IsMongoId()
  forUserId?: string;
}

