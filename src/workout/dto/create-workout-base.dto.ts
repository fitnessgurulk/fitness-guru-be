import {
  IsString,
  IsNotEmpty,
  IsArray,
  ArrayMinSize,
  ArrayNotEmpty,
  IsNumber,
  ValidateNested,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { WorkoutExerciseType } from '../../../lib/common/enum';

export class ExerciseDto {
  @IsNotEmpty()
  @IsNumber()
  readonly order: number;

  @IsNotEmpty()
  @IsString()
  readonly exercise: string;

  @IsNotEmpty()
  @IsNumber()
  readonly sets: number;

  @IsNotEmpty()
  @IsNumber()
  readonly reps: number;

  @IsNotEmpty()
  @IsNumber()
  readonly rest: number;

  @IsOptional()
  @IsEnum(WorkoutExerciseType)
  readonly type?: number;
}

export class ExerciseDayDto {
  @IsNotEmpty()
  @IsNumber()
  readonly day: number;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ExerciseDto)
  readonly exercises: ExerciseDto[];
}

export class CreateWorkoutBaseDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ExerciseDayDto)
  readonly exerciseDays: ExerciseDayDto[];
}
