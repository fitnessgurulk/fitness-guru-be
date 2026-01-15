import { IsString, IsNotEmpty, IsEnum } from 'class-validator';
import { Gender } from '../../../lib/common/enum';

export class CreateClientDto {
  @IsNotEmpty()
  @IsString()
  readonly firstName: string;

  @IsNotEmpty()
  @IsString()
  readonly lastName: string;

  @IsNotEmpty()
  @IsString()
  readonly email: string;

  @IsNotEmpty()
  @IsString()
  readonly password: string;

  @IsNotEmpty()
  @IsString()
  readonly mobileNumber: string;

  @IsNotEmpty()
  @IsString()
  readonly city: string;

  @IsNotEmpty()
  @IsEnum(Gender)
  readonly gender: Gender;
}
