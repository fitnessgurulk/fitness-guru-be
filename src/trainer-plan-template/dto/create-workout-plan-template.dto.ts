import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class CreateWorkoutPlanTemplateDto {
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @IsNotEmpty()
  @IsArray()
  // Use `any` to avoid class-transformer coercing nested unknown structures.
  // We still validate shape with `@IsArray()`.
  readonly days: any;
}
