import { IsString, ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class Token {
  @ApiProperty()
  @IsString()
  accessToken: string;

  @ApiProperty()
  @IsString()
  refreshToken: string;
}

export class TokenResponse extends GeneralResponse {
  @ApiProperty()
  @Type(() => Token)
  @ValidateNested()
  data: Token;
}
