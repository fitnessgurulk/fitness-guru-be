import { IsString, ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Trainer } from '../entities/trainer.entity';
import { TrainerSubscription } from '../../trainer-subscription/entities/trainer-subscription.entity';

class TrainerAndToken {
  @ApiProperty()
  @IsString()
  accessToken: string;

  @ApiProperty()
  @IsString()
  refreshToken: string;

  @ApiProperty()
  @Type(() => Trainer)
  @ValidateNested()
  trainer: Trainer;

  @ApiProperty()
  @Type(() => TrainerSubscription)
  @ValidateNested()
  subscription: TrainerSubscription;
}

export class TrainerAndTokenResponse extends GeneralResponse {
  @ApiProperty()
  @Type(() => TrainerAndToken)
  @ValidateNested()
  data: TrainerAndToken;
}
