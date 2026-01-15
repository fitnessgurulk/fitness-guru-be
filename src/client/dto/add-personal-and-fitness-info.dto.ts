import { IsNotEmpty, IsEnum, IsNumber, ValidateNested, IsBoolean } from 'class-validator';
import {
  ActivityLevel,
  ExpertiseLevel,
  Goal,
  Unit,
} from '../../../lib/common/enum';
import { Type } from 'class-transformer';

export class PersonalInfoDto {
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  readonly age: number;

  @IsNotEmpty()
  @IsEnum(Unit)
  readonly unit: Unit;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  readonly weight: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  readonly height: number;
}

class FitnessInfo {
  @IsNotEmpty()
  @IsEnum(ActivityLevel)
  readonly activityLevel: ActivityLevel;

  @IsNotEmpty()
  @IsEnum(Goal)
  readonly goal: Goal;

  @IsNotEmpty()
  @IsEnum(ExpertiseLevel)
  readonly expertiseLevel: ExpertiseLevel;
}

export class AddPersonalAndFitnessInfoDto {
  @IsNotEmpty()
  @Type(() => PersonalInfoDto)
  @ValidateNested()
  readonly personalInfo: PersonalInfoDto;

  @IsNotEmpty()
  @Type(() => FitnessInfo)
  @ValidateNested()
  readonly fitnessInfo: FitnessInfo;

  @IsNotEmpty()
  @IsBoolean()
  readonly isInjured: boolean;


}
