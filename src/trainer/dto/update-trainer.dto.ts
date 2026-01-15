import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { TrainingFor } from '../../../lib/common/enum';
import { Transform } from 'class-transformer';

export class UpdateTrainerDto {
  @IsOptional()
  @IsEnum(TrainingFor)
  readonly trainingFor?: TrainingFor;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  readonly yearsOfExperience?: number;

  @IsOptional()
  @IsString()
  readonly socialLink?: string;
}