import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTrainerSubscriptionDto {
  @IsNotEmpty()
  @IsString()
  readonly trainerSubscriptionPlanId: string;
}
