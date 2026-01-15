import {
  IsNotEmpty,
  IsString,
} from 'class-validator';

export class ClientMealPlanDownloadRequestDto {
  @IsNotEmpty()
  @IsString()
  readonly mealPlanId: string;

  @IsNotEmpty()
  @IsString()
  readonly clientId: string;
}
