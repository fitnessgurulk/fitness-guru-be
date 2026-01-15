import {
  IsNotEmpty,
  IsString,
} from 'class-validator';

export class ClientProfileDownloadRequestDto {
  @IsNotEmpty()
  @IsString()
  readonly requestId: string;
}
