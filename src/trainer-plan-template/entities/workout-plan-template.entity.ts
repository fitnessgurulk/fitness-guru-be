import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import mongoose from 'mongoose';

export type WorkoutPlanTemplateDocument = HydratedDocument<WorkoutPlanTemplate>;

@Schema({ timestamps: true })
export class WorkoutPlanTemplate {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Trainer',
  })
  trainerId: mongoose.Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ type: mongoose.Schema.Types.Mixed, required: true })
  days: unknown[];
}

export const WorkoutPlanTemplateEntity =
  SchemaFactory.createForClass(WorkoutPlanTemplate);

WorkoutPlanTemplateEntity.index({ trainerId: 1, createdAt: -1 });
