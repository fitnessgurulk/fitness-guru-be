import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';
import { Goal } from '../../../lib/common/enum';

export class CreateMealScheduleRequestDto {
  @IsNotEmpty()
  @IsEnum(Goal)
  readonly goal: Goal;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly age: number;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly weight: number;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  readonly height: number;
}
