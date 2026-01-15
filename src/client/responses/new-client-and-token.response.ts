import { IsEnum, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Gender, Role } from '../../../lib/common/enum';

class NewClient {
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
  readonly mobileNumber: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly city: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(Gender)
  readonly gender: Gender;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(Role)
  readonly role: Role;
}

class NewClientAndToken {
  @ApiProperty()
  @IsString()
  readonly accessToken: string;

  @ApiProperty()
  @IsString()
  readonly refreshToken: string;

  @ApiProperty()
  @Type(() => NewClient)
  @ValidateNested()
  readonly client: NewClient;
}

export class NewClientAndTokenResponse extends GeneralResponse {
  @ApiProperty()
  @Type(() => NewClientAndToken)
  @ValidateNested()
  readonly data: NewClientAndToken;
}
