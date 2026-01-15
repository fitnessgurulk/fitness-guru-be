import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';
import mongoose from 'mongoose';
import { MealPlanType } from '../../../lib/common/enum';
import { MealPlanItem } from './meal-plan-item.entity';

export type MealPlanDocument = HydratedDocument<MealPlan>;

@Schema({ timestamps: true })
export class MealPlan extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Client',
  })
  clientId: string;

  @Prop({ required: true, enum: Object.values(MealPlanType) })
  type: MealPlanType;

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
    required: false,
    ref: 'Trainer',
  })
  createdBy?: string;
}

export const MealPlanEntity = SchemaFactory.createForClass(MealPlan);
