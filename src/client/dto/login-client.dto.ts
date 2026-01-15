import { IsString, IsNotEmpty } from 'class-validator';

export class LoginClientDto {
  @IsNotEmpty()
  @IsString()
  readonly email: string;

  @IsNotEmpty()
  @IsString()
  readonly password: string;
}
