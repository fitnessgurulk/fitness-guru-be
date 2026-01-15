import {
  IsNotEmpty,
  IsString,
} from 'class-validator';

export class ClientWorkoutDownloadRequestDto {
  @IsNotEmpty()
  @IsString()
  readonly workoutId: string;

  @IsNotEmpty()
  @IsString()
  readonly clientId: string;
}
