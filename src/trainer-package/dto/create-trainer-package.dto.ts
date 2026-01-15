import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateTrainerPackageDto {
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @IsNotEmpty()
  @IsNumber()
  readonly trainingPeriod: number;

  @IsNotEmpty()
  @IsString()
  readonly packageBrief: string;

  @IsNotEmpty()
  @IsNumber()
  readonly price: number;
}
