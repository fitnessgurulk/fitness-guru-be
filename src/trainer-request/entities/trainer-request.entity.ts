import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import {
  ActivityLevel,
  Cardiovascular,
  Gender,
  Goal,
  TrainerRequestStatus,
  TrainerRequestType,
  Unit,
  WorkoutPlace,
} from '../../../lib/common/enum';
import * as mongoose from 'mongoose';
import { CalculatedMetrics } from '../../client/entities/client.entity';

export type TrainerRequestDocument = HydratedDocument<TrainerRequest>;

export class HomeEquipmentFileData {
  @Prop({ required: true })
  homeEquipmentFileKey: string;

  @Prop({ required: true })
  homeEquipmentFileUrl: string;
}

export class BodyViewFileData {
  @Prop({ required: false })
  frontViewFileKey: string;

  @Prop({ required: false })
  frontViewFileUrl: string;

  @Prop({ required: false })
  backViewFileKey: string;

  @Prop({ required: false })
  backViewFileUrl: string;

  @Prop({ required: false })
  sideViewFileKey: string;

  @Prop({ required: false })
  sideViewFileUrl: string;

  @Prop({ required: false })
  lowerBodyViewFileKey: string;

  @Prop({ required: false })
  lowerBodyViewFileUrl: string;
}


@Schema({ timestamps: true })
export class TrainerRequest {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Trainer',
  })
  trainerId: string;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Client',
  })
  clientId: string;

  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true })
  occupation: string;

  @Prop({ required: true, enum: Object.values(Gender) })
  gender: Gender;

  @Prop({ required: true })
  readonly age: number;

  @Prop({ required: true, enum: Object.values(Unit) })
  readonly unit: Unit;

  @Prop({ required: true })
  readonly weight: number;

  @Prop({ required: true })
  readonly height: number;

  @Prop({ required: true, enum: Object.values(WorkoutPlace) })
  readonly workoutPlace: WorkoutPlace;

  @Prop({ required: false, min: 1, max: 6 })
  readonly workoutDaysPerWeek: number;

  @Prop()
  readonly homeEquipments: string;

  @Prop({ required: false, type: [HomeEquipmentFileData] })
  readonly homeEquipmentFileData: HomeEquipmentFileData[];

  @Prop({ required: true, type: BodyViewFileData })
  readonly bodyViewFileData: BodyViewFileData;

  @Prop({ required: true })
  readonly isAnyFoodAllergies: boolean;

  @Prop()
  readonly foodAllergies: string;

  @Prop({ required: true })
  readonly isAnyInjuries: boolean;

  @Prop()
  readonly injuries: string;

  @Prop({ required: true })
  readonly isAnyPhysicalLimitations: boolean;

  @Prop()
  readonly physicalLimitations: string;

  @Prop({ required: true })
  readonly isUsingAnyMedications: boolean;

  @Prop()
  readonly usingMedications: string;

  @Prop({ required: true, enum: Object.values(ActivityLevel) })
  readonly activityLevel: ActivityLevel;

  @Prop({ required: true, enum: Object.values(Goal) })
  readonly goal: Goal;

  @Prop({ required: true })
  readonly weeklyMealBudget: number;

  @Prop({ required: true })
  readonly isUseAnySupplements: boolean;

  @Prop()
  readonly supplements: string;

  @Prop({ required: true, enum: Object.values(Cardiovascular) })
  readonly cardiovascular: Cardiovascular;

  @Prop({ required: true })
  readonly oneSetPushUpCount: number;

  @Prop({ required: true })
  readonly oneSetBodyWeightSquats: number;

  @Prop({ required: true })
  readonly oneSetPullUps: number;

  @Prop({ required: true })
  readonly canTouchToesKeepingLegsStraight: boolean;

  @Prop({ required: true })
  readonly isPracticingAnyFlexibilityExercises: boolean;

  @Prop({ required: true, type: CalculatedMetrics })
  readonly calculatedMetrics: CalculatedMetrics;

  @Prop({ required: true, enum: Object.values(TrainerRequestStatus) })
  readonly status: TrainerRequestStatus;

  @Prop({ required: true, enum: Object.values(TrainerRequestType) })
  readonly type: TrainerRequestType;
}

export const TrainerRequestEntity =
  SchemaFactory.createForClass(TrainerRequest);
