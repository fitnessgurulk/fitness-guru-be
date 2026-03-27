import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import {
  ActivityLevel,
  ExpertiseLevel,
  Gender,
  Goal,
  Role,
  Unit,
} from '../../../lib/common/enum';
import { ApiHideProperty } from '@nestjs/swagger';

export type ClientDocument = HydratedDocument<Client>;

export class PersonalInfo {
  @Prop({ required: true })
  age: number;

  @Prop({ required: true, enum: Object.values(Unit) })
  unit: Unit;

  @Prop({ required: true })
  weight: number;

  @Prop({ required: true })
  height: number;
}

export class FitnessInfo {
  @Prop({ required: true, enum: Object.values(ActivityLevel) })
  activityLevel: ActivityLevel;

  @Prop({ required: true, enum: Object.values(Goal) })
  goal: Goal;

  @Prop({ required: true, enum: Object.values(ExpertiseLevel) })
  expertiseLevel: ExpertiseLevel;
}

export class CalculatedMetrics {
  @Prop({ required: true })
  bmr: number;

  @Prop({ required: true })
  dci: number;
}

@Schema({ timestamps: true })
export class Client {
  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  @ApiHideProperty()
  password: string;

  @Prop({ required: true, unique: true })
  mobileNumber: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true, enum: Object.values(Gender) })
  gender: Gender;

  @Prop({ required: true, enum: Object.values(Role) })
  role: Role;

  @Prop({ required: false, default: false })
  isInjured: boolean;

  @Prop({ required: false, type: PersonalInfo })
  personalInfo: PersonalInfo;

  @Prop({ required: false, type: FitnessInfo })
  fitnessInfo: FitnessInfo;

  @Prop({ required: false, type: CalculatedMetrics })
  calculatedMetrics: CalculatedMetrics;

  @Prop({ required: false })
  @ApiHideProperty()
  refreshToken: string;

  @Prop({ required: false })
  profileImageFileKey: string;

  @Prop({ required: false })
  profileImageFileUrl: string;

  @Prop({ required: false, type: [String], default: [] })
  @ApiHideProperty()
  deviceTokens: string[];
}

export const ClientEntity = SchemaFactory.createForClass(Client);
