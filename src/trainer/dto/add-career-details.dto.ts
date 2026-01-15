import { IsNotEmpty, IsEnum, IsNumber, IsString } from 'class-validator';
import { TrainingFor } from '../../../lib/common/enum';
import { Transform } from 'class-transformer';

export class AddCareerDetailsDto {
  @IsNotEmpty()
  @IsEnum(TrainingFor)
  readonly trainingFor: TrainingFor;

  @IsNotEmpty()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  readonly yearsOfExperience: number;

  @IsNotEmpty()
  @IsString()
  readonly socialLink: string;
}
