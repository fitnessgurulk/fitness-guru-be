import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Document } from 'mongoose';

export type ClientSubscriptionPlanDocument = HydratedDocument<ClientSubscriptionPlan>;

@Schema({ timestamps: true })
export class ClientSubscriptionPlan extends Document {

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  benefits: string[];

  @Prop({ required: true })
  price: number;
}

export const ClientSubscriptionPlanEntity = SchemaFactory.createForClass(ClientSubscriptionPlan);
