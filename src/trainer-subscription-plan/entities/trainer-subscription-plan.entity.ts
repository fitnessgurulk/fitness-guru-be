import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Document } from 'mongoose';

export type TrainerSubscriptionPlanDocument = HydratedDocument<TrainerSubscriptionPlan>;

@Schema({ timestamps: true })
export class TrainerSubscriptionPlan extends Document {

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  benefits: string[];

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  memberCount: number;
}

export const TrainerSubscriptionPlanEntity = SchemaFactory.createForClass(TrainerSubscriptionPlan);
