import {
  IsString,
  IsNotEmpty,
} from 'class-validator';
import { CreateWorkoutBaseDto } from './create-workout-base.dto';

export class CreateWorkoutByTrainerDto extends CreateWorkoutBaseDto {
  @IsNotEmpty()
  @IsString()
  readonly clientId: string;
}
