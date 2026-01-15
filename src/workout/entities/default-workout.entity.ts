import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Document } from 'mongoose';
import { WorkoutExerciseDay } from './workout-exercise-day.entity';

export type DefaultWorkoutDocument = HydratedDocument<DefaultWorkout>;

@Schema({ timestamps: true })
export class DefaultWorkout extends Document {
  @Prop({ required: true })
  readonly name: string;

  @Prop({ required: true, type: [WorkoutExerciseDay] })
  exerciseDays: WorkoutExerciseDay[];
}

export const DefaultWorkoutEntity = SchemaFactory.createForClass(DefaultWorkout);
