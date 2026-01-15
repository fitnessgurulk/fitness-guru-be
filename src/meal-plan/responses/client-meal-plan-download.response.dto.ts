import { IsString, ValidateNested } from 'class-validator';
import { GeneralResponse } from '../../../lib/responses/general.response';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class ClientMealPlanUrl {
  @ApiProperty()
  @IsString()
  fileUrl: string;

  @ApiProperty()
  @IsString()
  fileKey: string;
}

export class ClientMealPlanDownloadResponse extends GeneralResponse {
  @ApiProperty()
  @Type(() => ClientMealPlanUrl)
  @ValidateNested()
  data: ClientMealPlanUrl;
}
