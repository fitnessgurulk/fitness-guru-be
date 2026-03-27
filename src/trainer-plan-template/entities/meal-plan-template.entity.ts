import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import mongoose from 'mongoose';

export type MealPlanTemplateDocument = HydratedDocument<MealPlanTemplate>;

@Schema({ timestamps: true })
export class MealPlanTemplate {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Trainer',
  })
  trainerId: mongoose.Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ type: mongoose.Schema.Types.Mixed, required: true })
  mealDetails: Record<string, unknown>;
}

export const MealPlanTemplateEntity =
  SchemaFactory.createForClass(MealPlanTemplate);

MealPlanTemplateEntity.index({ trainerId: 1, createdAt: -1 });
