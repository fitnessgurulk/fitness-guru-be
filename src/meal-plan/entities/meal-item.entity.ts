import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MealItemUnit } from '../../../lib/common/enum';

export type MealItemDocument = HydratedDocument<MealItem>;

@Schema({ timestamps: true })
export class MealItem {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true, enum: Object.values(MealItemUnit) })
  unit: MealItemUnit;

  @Prop({ required: true })
  unitAmount: number;

  @Prop({ required: true })
  calPerUnit: number;

  @Prop({ required: true })
  carbs: number;

  @Prop({ required: true })
  protein: number;

  @Prop({ required: true })
  fats: number;
}

export const MealItemEntity = SchemaFactory.createForClass(MealItem);
