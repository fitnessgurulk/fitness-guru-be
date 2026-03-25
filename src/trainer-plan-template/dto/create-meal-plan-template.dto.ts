import { IsNotEmpty, IsObject, IsString } from 'class-validator';

export class CreateMealPlanTemplateDto {
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @IsNotEmpty()
  @IsObject()
  // Avoid class-transformer coercion of nested payload.
  readonly mealDetails: any;
}
