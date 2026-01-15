import { IsString, IsNotEmpty } from 'class-validator';
import { CreateFitnessGuruRequestDto } from './create-fitness-guru-request.dto';

export class CreateTrainerRequestDto extends CreateFitnessGuruRequestDto {
  @IsNotEmpty()
  @IsString()
  readonly trainerId: string;
}
