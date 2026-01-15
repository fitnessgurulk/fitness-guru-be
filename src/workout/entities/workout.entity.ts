import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Document } from 'mongoose';
import mongoose from 'mongoose';
import { WorkoutType } from '../../../lib/common/enum';
import { WorkoutExerciseDay } from './workout-exercise-day.entity';

export type WorkoutDocument = HydratedDocument<Workout>;

@Schema({ timestamps: true })
export class Workout extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Client',
  })
  clientId: string;

  @Prop({ required: true, enum: Object.values(WorkoutType) })
  type: WorkoutType;

  @Prop({ required: true, type: [WorkoutExerciseDay] })
  exerciseDays: WorkoutExerciseDay[];

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: false,
    ref: 'Trainer',
  })
  createdBy?: string;
}

export const WorkoutEntity = SchemaFactory.createForClass(Workout);
