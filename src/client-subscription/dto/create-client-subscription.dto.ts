import { IsNotEmpty, IsString } from 'class-validator';

export class CreateClientSubscriptionDto {
  @IsNotEmpty()
  @IsString()
  readonly clientSubscriptionPlanId: string;
}
