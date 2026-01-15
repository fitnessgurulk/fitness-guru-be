import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Role, TrainingFor } from '../../../lib/common/enum';
import { ApiHideProperty } from '@nestjs/swagger';
import mongoose from 'mongoose';

export type TrainerDocument = HydratedDocument<Trainer>;

class PortfolioFileData {
  @Prop({ required: true })
  portfolioFileKey: string;

  @Prop({ required: true })
  portfolioFileUrl: string;
}

@Schema({ timestamps: true })
export class Trainer {
  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  @ApiHideProperty()
  password: string;

  @Prop({ required: true, unique: true })
  mobileNumber: string;

  @Prop({ required: true })
  address: string;

  @Prop({ required: true, enum: Object.values(Role) })
  role: Role;

  @Prop({ required: false, enum: Object.values(TrainingFor) })
  trainingFor: TrainingFor;

  @Prop({ required: false })
  yearsOfExperience: number;

  @Prop({ required: false })
  socialLink: string;

  @Prop({ required: false })
  certificationFileKey: string;

  @Prop({ required: false })
  certificationFileUrl: string;

  @Prop({ required: false, type: [PortfolioFileData] })
  portfolioFileData: PortfolioFileData[];

  @Prop({ required: false })
  profileImageFileKey: string;

  @Prop({ required: false })
  profileImageFileUrl: string;

  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Client' }],
    required: false,
  })
  clientIds: string[];

  @Prop({ required: false })
  @ApiHideProperty()
  refreshToken: string;
}

export const TrainerEntity = SchemaFactory.createForClass(Trainer);
