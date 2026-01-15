import {
  IsNotEmpty,
  IsEnum,
} from 'class-validator';
import { WorkoutType } from '../../../lib/common/enum';
import { CreateWorkoutBaseDto } from './create-workout-base.dto';

export class CreateWorkoutDto extends CreateWorkoutBaseDto {
  @IsNotEmpty()
  @IsEnum(WorkoutType)
  readonly type: WorkoutType;
}
