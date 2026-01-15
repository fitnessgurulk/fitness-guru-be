import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Document } from 'mongoose';
import mongoose from 'mongoose';
import { WorkoutExerciseDay } from './workout-exercise-day.entity';

export type ExternalClientWorkoutDocument = HydratedDocument<ExternalClientWorkout>;

@Schema({ timestamps: true })
export class ExternalClientWorkout extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'ExternalClient',
  })
  externalClientId: string;

  @Prop({ required: true, type: [WorkoutExerciseDay] })
  exerciseDays: WorkoutExerciseDay[];

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Trainer',
  })
  createdBy: string;
}

export const ExternalClientWorkoutEntity = SchemaFactory.createForClass(ExternalClientWorkout);
