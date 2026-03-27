import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsObject } from 'class-validator';

export class SendNotificationToTopicDto {
  @ApiProperty({
    description: 'Topic to send notification to',
    example: 'all-users',
  })
  @IsNotEmpty()
  @IsString()
  topic: string;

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
}

