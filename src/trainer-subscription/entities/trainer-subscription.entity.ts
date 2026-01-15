import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Document } from 'mongoose';
import mongoose from 'mongoose';
import { SubscriptionStatus } from '../../../lib/common/enum';

export type TrainerSubscriptionDocument = HydratedDocument<TrainerSubscription>;

@Schema({ timestamps: true })
export class TrainerSubscription extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Trainer',
  })
  trainerId: string;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'TrainerSubscriptionPlan',
  })
  trainerSubscriptionPlanId: string;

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

export const TrainerSubscriptionEntity = SchemaFactory.createForClass(TrainerSubscription);
