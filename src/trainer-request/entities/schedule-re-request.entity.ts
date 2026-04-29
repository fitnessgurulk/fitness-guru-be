import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import * as mongoose from 'mongoose';
import { Goal, ScheduleRequestType, TrainerRequestStatus } from '../../../lib/common/enum';
import { BodyViewFileData } from './trainer-request.entity';

export type ScheduleReRequestDocument = HydratedDocument<ScheduleReRequest>;

@Schema({ timestamps: true })
export class ScheduleReRequest {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Client',
  })
  clientId: string;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Trainer',
  })
  trainerId: string;

  @Prop({ required: true, enum: Object.values(ScheduleRequestType) })
  requestType: ScheduleRequestType;

  @Prop({ required: false, min: 1, max: 6 })
  workoutDaysPerWeek?: number;

  @Prop({ required: false, type: BodyViewFileData })
  bodyViewFileData?: BodyViewFileData;

  @Prop({ required: false, enum: Object.values(Goal) })
  goal?: Goal;

  @Prop({ required: false })
  age?: number;

  @Prop({ required: false })
  weight?: number;

  @Prop({ required: false })
  height?: number;

  @Prop({ required: true, enum: Object.values(TrainerRequestStatus) })
  status: TrainerRequestStatus;

  // `@Schema({ timestamps: true })` makes Mongoose attach these fields at runtime.
  // Declaring them here fixes TypeScript access errors.
  createdAt?: Date;
  updatedAt?: Date;
  
}

export const ScheduleReRequestEntity = SchemaFactory.createForClass(ScheduleReRequest);
