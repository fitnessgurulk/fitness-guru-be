import { IsEnum, IsOptional } from 'class-validator';
import { TrainerRequestStatus } from 'lib/common/enum';

export class GetTrainerRequestsQueryParamDto {
  @IsOptional()
  @IsEnum(TrainerRequestStatus)
  status?: TrainerRequestStatus;
}