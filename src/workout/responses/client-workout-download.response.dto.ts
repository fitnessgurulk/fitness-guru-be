import { IsString, ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class ClientWorkoutUrl {
  @ApiProperty()
  @IsString()
  fileUrl: string;

  @ApiProperty()
  @IsString()
  fileKey: string;
}

export class ClientWorkoutDownloadResponse extends GeneralResponse {
  @ApiProperty()
  @Type(() => ClientWorkoutUrl)
  @ValidateNested()
  data: ClientWorkoutUrl;
}
