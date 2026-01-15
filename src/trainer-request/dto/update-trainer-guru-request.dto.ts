import {
  IsEnum,
  IsNotEmpty,
} from 'class-validator';
import {
  TrainerRequestStatus
} from '../../../lib/common/enum';

export class UpdateTrainerRequestDto {
  @IsNotEmpty()
  @IsEnum(TrainerRequestStatus)
  readonly status: TrainerRequestStatus;
}