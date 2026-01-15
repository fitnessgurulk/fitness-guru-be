import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Document } from 'mongoose';
import { Unit } from '../../../lib/common/enum';

export type LogWorkoutDocument = HydratedDocument<LogWorkout>;

@Schema({ timestamps: true })
export class LogSet extends Document {
  @Prop({ required: true })
  setNo: number;

  @Prop({ required: true })
  unit: Unit;

  @Prop({ required: true })
  totalWeight: number;

  @Prop({ required: true })
  totalReps: number;
}

@Schema({ timestamps: true })
export class LogExercise extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Exercise',
  })
  exerciseId: string;

  @Prop({ required: true, type: [LogSet] })
  logSets: LogSet[];
}


@Schema({ timestamps: true })
export class LogWorkout extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Client',
  })
  clientId: string;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Workout',
  })
  workoutId: string;

  @Prop({ required: true })
  logDate: Date;

  @Prop({ required: true })
  exerciseDay: number;

  @Prop({ required: true, type: [LogExercise] })
  logExercises: LogExercise[];
}

export const LogWorkoutEntity = SchemaFactory.createForClass(LogWorkout);

LogWorkoutEntity.index({ clientId: 1, workoutId: 1, logDate: 1, exerciseDay: 1 }, { unique: true });
