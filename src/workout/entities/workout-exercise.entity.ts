import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { Document } from 'mongoose';
import { WorkoutExerciseType } from '../../../lib/common/enum';

export type WorkoutExerciseDocument = HydratedDocument<WorkoutExercise>;

@Schema()
export class WorkoutExercise extends Document {
  @Prop({ required: true })
  order: number;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exercise',
    required: true,
  })
  exercise: string;

  @Prop({ required: true })
  sets: number;

  @Prop({ required: true })
  reps: number;

  @Prop({ required: true })
  rest: number;

  @Prop({ required: true, default: WorkoutExerciseType.Normalset })
  type: string;
}

export const WorkoutExerciseEntity = SchemaFactory.createForClass(WorkoutExercise);