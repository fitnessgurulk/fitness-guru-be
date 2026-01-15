import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import {
  ActivityLevel,
  Gender,
  Goal,
} from '../../../lib/common/enum';
import * as mongoose from 'mongoose';
import { CalculatedMetrics, PersonalInfo } from '../../client/entities/client.entity';

export type ExternalClientDocument = HydratedDocument<ExternalClient>;

@Schema({ timestamps: true })
export class ExternalClient {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Trainer',
  })
  trainerId: string;

  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true, enum: Object.values(ActivityLevel) })
  activityLevel: ActivityLevel;

  @Prop({ required: true, enum: Object.values(Goal) })
  goal: Goal;

  @Prop({ required: true, enum: Object.values(Gender) })
  gender: Gender;

  @Prop({ required: false, type: PersonalInfo })
  personalInfo: PersonalInfo;

  @Prop({ required: true })
  profilePhotoKey: string;

  @Prop({ required: true })
  profilePhotoUrl: string;

  @Prop({ required: false, type: CalculatedMetrics })
  calculatedMetrics: CalculatedMetrics;
}

export const ExternalClientEntity =
  SchemaFactory.createForClass(ExternalClient);
