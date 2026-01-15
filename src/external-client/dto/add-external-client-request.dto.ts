import {
  IsEnum,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';
import {
  ActivityLevel,
  Gender,
  Goal,
} from '../../../lib/common/enum';
import { Type } from 'class-transformer';
import { PersonalInfoDto } from '../../client/dto/add-personal-and-fitness-info.dto';

export class AddExternalClientRequestDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEnum(ActivityLevel)
  activityLevel: ActivityLevel;

  @IsNotEmpty()
  @IsEnum(Goal)
  goal: Goal;

  @IsNotEmpty()
  @IsEnum(Gender)
  gender: Gender;

  @IsNotEmpty()
  @Type(() => PersonalInfoDto)
  @ValidateNested()
  personalInfo: PersonalInfoDto;
}
