import { ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ClientSubscription } from '../entities/client-subscription.entity';

export class ClientSubscriptionResponse extends GeneralResponse {
  @ApiProperty()
  @Type(() => ClientSubscription)
  @ValidateNested()
  data: ClientSubscription;
}
