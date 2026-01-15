import { IsNumber, ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class GetLastWeekLogAnalyticsByWorkoutDayExerciseResponse {
  @ApiProperty()
  @IsNumber()
  sets: number;

  @ApiProperty()
  @IsNumber()
  setsIncrement: number;

  @ApiProperty()
  @IsNumber()
  reps: number;

  @ApiProperty()
  @IsNumber()
  repsIncrement: number;

  @ApiProperty()
  @IsNumber()
  weight: number;

  @ApiProperty()
  @IsNumber()
  weightIncrement: number;

  @ApiProperty()
  @IsNumber()
  kgPerRep: number;

  @ApiProperty()
  @IsNumber()
  kgPerRepIncrement: number;
}

export class GetLastWeekLogAnalyticsByWorkoutDayExerciseResponseDto extends GeneralResponse {
  @ApiProperty()
  @Type(() => GetLastWeekLogAnalyticsByWorkoutDayExerciseResponse)
  @ValidateNested()
  data: GetLastWeekLogAnalyticsByWorkoutDayExerciseResponse;
}
