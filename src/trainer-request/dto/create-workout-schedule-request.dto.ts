import { IsInt, IsNotEmpty, Max, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateWorkoutScheduleRequestDto {
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @Max(6)
  @Transform(({ value }) => Number(value))
  readonly workoutDaysPerWeek: number;
}
