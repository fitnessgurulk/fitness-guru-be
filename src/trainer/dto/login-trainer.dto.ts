import { IsString, IsNotEmpty } from 'class-validator';

export class LoginTrainerDto {
  @IsNotEmpty()
  @IsString()
  readonly email: string;

  @IsNotEmpty()
  @IsString()
  readonly password: string;
}
