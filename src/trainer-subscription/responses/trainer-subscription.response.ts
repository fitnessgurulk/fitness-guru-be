import { ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { TrainerSubscription } from '../entities/trainer-subscription.entity';

export class TrainerSubscriptionResponse extends GeneralResponse {
  @ApiProperty()
  @Type(() => TrainerSubscription)
  @ValidateNested()
  data: TrainerSubscription;
}
