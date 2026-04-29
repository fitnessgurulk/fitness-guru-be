import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';
import {
  ActivityLevel,
  Gender,
  Goal,
  Unit,
  WorkoutPlace,
  Cardiovascular
} from '../../../lib/common/enum';

export class CreateFitnessGuruRequestDto {
  @IsNotEmpty()
  @IsString()
  readonly fullName: string;

  @IsNotEmpty()
  @IsString()
  readonly occupation: string;

  @IsNotEmpty()
  @IsEnum(Gender)
  readonly gender: Gender;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly age: number;

  @IsNotEmpty()
  @IsEnum(Unit)
  readonly unit: Unit;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly weight: number;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly height: number;

  @IsNotEmpty()
  @IsEnum(WorkoutPlace)
  readonly workoutPlace: WorkoutPlace;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(6)
  @Transform(({ value }) => Number(value))
  readonly workoutDaysPerWeek: number;

  @IsNotEmpty()
  @IsString()
  @ValidateIf((o) => o.workoutPlace === WorkoutPlace.Home)
  readonly homeEquipments: string;

  @IsNotEmpty()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  readonly isAnyFoodAllergies: boolean;

  @IsNotEmpty()
  @IsString()
  @ValidateIf((o) => o.isAnyFoodAllergies === true)
  readonly foodAllergies: string;

  @IsNotEmpty()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  readonly isAnyInjuries: boolean;

  @IsNotEmpty()
  @IsString()
  @ValidateIf((o) => o.isAnyInjuries === true)
  readonly injuries: string;

  @IsNotEmpty()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  readonly isAnyPhysicalLimitations: boolean;

  @IsNotEmpty()
  @IsString()
  @ValidateIf((o) => o.isAnyPhysicalLimitations === true)
  readonly physicalLimitations: string;

  @IsNotEmpty()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  readonly isUsingAnyMedications: boolean;

  @IsNotEmpty()
  @IsString()
  @ValidateIf((o) => o.isUsingAnyMedications === true)
  readonly usingMedications: string;

  @IsNotEmpty()
  @IsEnum(ActivityLevel)
  readonly activityLevel: ActivityLevel;

  @IsNotEmpty()
  @IsEnum(Goal)
  readonly goal: Goal;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly weeklyMealBudget: number;

  @IsNotEmpty()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  readonly isUseAnySupplements: boolean;

  @IsNotEmpty()
  @IsString()
  @ValidateIf((o) => o.isUseAnySupplements === true)
  readonly supplements: string;

  @IsNotEmpty()
  @IsEnum(Cardiovascular)
  readonly cardiovascular: Cardiovascular;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly oneSetPushUpCount: number;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly oneSetBodyWeightSquats: number;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly oneSetPullUps: number;

  @IsNotEmpty()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  readonly canTouchToesKeepingLegsStraight: boolean;

  @IsNotEmpty()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  readonly isPracticingAnyFlexibilityExercises: boolean;
}