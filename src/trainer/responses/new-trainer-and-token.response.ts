import { IsEnum, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../../lib/common/enum';

class NewTrainer {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly firstName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly lastName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly email: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly password: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly mobileNumber: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly address: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(Role)
  readonly role: Role;
}

class NewTrainerAndToken {
  @ApiProperty()
  @IsString()
  accessToken: string;

  @ApiProperty()
  @IsString()
  refreshToken: string;

  @ApiProperty()
  @Type(() => NewTrainer)
  @ValidateNested()
  trainer: NewTrainer;
}

export class NewTrainerAndTokenResponse extends GeneralResponse {
  @ApiProperty()
  @Type(() => NewTrainerAndToken)
  @ValidateNested()
  data: NewTrainerAndToken;
}
