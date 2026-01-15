import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import mongoose from 'mongoose';

export type TrainerPackageDocument = HydratedDocument<TrainerPackage>;

@Schema({ timestamps: true })
export class TrainerPackage {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Trainer',
  })
  trainerId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  trainingPeriod: number;

  @Prop({ required: true })
  packageBrief: string;

  @Prop({ required: true })
  price: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const TrainerPackageEntity =
  SchemaFactory.createForClass(TrainerPackage);

TrainerPackageEntity.index({ trainerId: 1, name: 1 }, { unique: true });
