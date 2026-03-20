import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RegisterDeviceTokenDto {
  @ApiProperty({
    description: 'Firebase Cloud Messaging device token',
    example: 'fGhJkLmNoPqRsTuVwXyZ1234567890',
  })
  @IsNotEmpty()
  @IsString()
  deviceToken: string;
}

