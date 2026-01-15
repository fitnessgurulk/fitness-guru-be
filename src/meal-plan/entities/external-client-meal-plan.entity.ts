import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';
import mongoose from 'mongoose';
import { MealPlanItem } from './meal-plan-item.entity';

export type ExternalClientMealPlanDocument = HydratedDocument<ExternalClientMealPlan>;

@Schema({ timestamps: true })
export class ExternalClientMealPlan extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'ExternalClient',
  })
  externalClientId: string;

  @Prop({ required: true, type: [MealPlanItem] })
  breakfast: MealPlanItem[];

  @Prop({ required: true, type: [MealPlanItem] })
  lunch: MealPlanItem[];

  @Prop({ required: true, type: [MealPlanItem] })
  dinner: MealPlanItem[];

  @Prop({ required: true, type: [MealPlanItem] })
  snack: MealPlanItem[];

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Trainer',
  })
  createdBy: string;
}

export const ExternalClientMealPlanEntity = SchemaFactory.createForClass(ExternalClientMealPlan);
