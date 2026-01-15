import {
  IsString,
  IsNotEmpty,
  IsArray,
  ArrayMinSize,
  ArrayNotEmpty,
  IsNumber,
  ValidateNested,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Unit } from '../../../lib/common/enum';

export class LogSetDto {
  @IsNotEmpty()
  @IsNumber()
  setNo: number;

  @IsNotEmpty()
  @IsEnum(Unit)
  unit: Unit;

  @IsNotEmpty()
  @IsNumber()
  totalWeight: number;

  @IsNotEmpty()
  @IsNumber()
  totalReps: number;
}

export class CreateLogSetDto {

  @IsNotEmpty()
  @IsString()
  workoutId: string;

  @IsNotEmpty()
  @IsString()
  exerciseId: string;

  @IsNotEmpty()
  @IsNumber()
  exerciseDay: number;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => LogSetDto)
  logSets: LogSetDto[];
}
