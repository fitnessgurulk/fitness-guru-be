import { IsString, ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Client } from '../entities/client.entity';
import { ClientSubscription } from '../../client-subscription/entities/client-subscription.entity';

class ClientAndToken {
  @ApiProperty()
  @IsString()
  accessToken: string;

  @ApiProperty()
  @IsString()
  refreshToken: string;

  @ApiProperty()
  @Type(() => Client)
  @ValidateNested()
  client: Client;

  @ApiProperty()
  @Type(() => ClientSubscription)
  @ValidateNested()
  subscription: ClientSubscription;
}

export class ClientAndTokenResponse extends GeneralResponse {
  @ApiProperty()
  @Type(() => ClientAndToken)
  @ValidateNested()
  data: ClientAndToken;
}
