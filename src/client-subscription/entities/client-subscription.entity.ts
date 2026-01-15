import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Document } from 'mongoose';
import mongoose from 'mongoose';
import { SubscriptionStatus } from '../../../lib/common/enum';

export type ClientSubscriptionDocument = HydratedDocument<ClientSubscription>;

@Schema({ timestamps: true })
export class ClientSubscription extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Client',
  })
  clientId: string;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'ClientSubscriptionPlan',
  })
  clientSubscriptionPlanId: string;

  @Prop({ required: true, enum: Object.values(SubscriptionStatus) })
  status: SubscriptionStatus;

  @Prop({ required: true })
  createdAt: Date;

  @Prop({ required: false })
  updatedAt: Date;
  
  @Prop({ required: false })
  paymentId: string;

  @Prop({ required: false })
  activatedAt: Date;

  @Prop({ required: false })
  expiresAt: Date;

}

export const ClientSubscriptionEntity = SchemaFactory.createForClass(ClientSubscription);
