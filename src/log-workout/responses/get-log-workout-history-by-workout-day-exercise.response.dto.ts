import { IsDateString, IsString, ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { LogSetDto } from '../dto/create-log-set.dto';

class GetLogWorkoutHistoryByWorkoutDayExerciseResponse {
  @ApiProperty()
  @IsDateString()
  logDate: string;

  @ApiProperty()
  @IsString()
  logSets: LogSetDto[];
}

export class GetLogWorkoutHistoryByWorkoutDayExerciseResponseDto extends GeneralResponse {
  @ApiProperty()
  @Type(() => GetLogWorkoutHistoryByWorkoutDayExerciseResponse)
  @ValidateNested()
  data: GetLogWorkoutHistoryByWorkoutDayExerciseResponse;
}
