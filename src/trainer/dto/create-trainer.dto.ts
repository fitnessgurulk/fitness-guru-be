import { IsString, IsNotEmpty } from 'class-validator';

export class CreateTrainerDto {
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
  readonly address: string;
}
