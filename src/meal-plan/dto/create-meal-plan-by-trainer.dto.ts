import {
  IsNotEmpty,
  IsString,
} from 'class-validator';
import { CreateMealPlanDto } from './create-meal-plan.dto';

export class CreateMealPlanByTrainerDto extends CreateMealPlanDto {
  @IsNotEmpty()
  @IsString()
  readonly clientId: string;
}
