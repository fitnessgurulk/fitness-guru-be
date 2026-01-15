import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';
import mongoose from 'mongoose';

export type MealPlanItemDocument = HydratedDocument<MealPlanItem>;

@Schema()
export class MealPlanItem extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'MealItem',
  })
  readonly mealItemId: string;

  @Prop({ required: true })
  readonly count: number;
}

export const MealPlanItemEntity = SchemaFactory.createForClass(MealPlanItem);
