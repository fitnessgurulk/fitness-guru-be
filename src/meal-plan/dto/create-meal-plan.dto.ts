import {
  ArrayMinSize,
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class MealPlanItemDto {
  @IsNotEmpty()
  @IsString()
  readonly mealItemId: string;

  @IsNotEmpty()
  @IsNumber()
  readonly count: number;
}

export class CreateMealPlanDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MealPlanItemDto)
  readonly breakfast: MealPlanItemDto[];

  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MealPlanItemDto)
  readonly lunch: MealPlanItemDto[];

  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MealPlanItemDto)
  readonly dinner: MealPlanItemDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MealPlanItemDto)
  readonly snack: MealPlanItemDto[];
}