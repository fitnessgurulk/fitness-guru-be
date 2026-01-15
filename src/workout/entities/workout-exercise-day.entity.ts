import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { WorkoutExercise } from './workout-exercise.entity';
import { Document, HydratedDocument } from 'mongoose';

export type WorkoutExerciseDayDocument = HydratedDocument<WorkoutExerciseDay>;

@Schema()
export class WorkoutExerciseDay extends Document {
  @Prop({ required: true })
  day: number;

  @Prop({ required: true, type: [WorkoutExercise] })
  exercises: WorkoutExercise[];
}

export const WorkoutExerciseDayEntity = SchemaFactory.createForClass(WorkoutExerciseDay);