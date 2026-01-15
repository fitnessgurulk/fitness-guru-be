import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import * as fs from 'fs-extra';
import { DefaultWorkoutDocument, DefaultWorkoutEntity } from '../src/workout/entities/default-workout.entity';
import * as path from 'path';
import * as csv from 'csv-parser';
import {
  WorkoutExerciseDay,
  WorkoutExerciseDayDocument,
  WorkoutExerciseDayEntity,
} from '../src/workout/entities/workout-exercise-day.entity';
import { Exercise, ExerciseDocument, ExerciseEntity } from '../src/workout/entities/exercise.entity';
import {
  WorkoutExercise,
  WorkoutExerciseDocument,
  WorkoutExerciseEntity,
} from '../src/workout/entities/workout-exercise.entity';

dotenv.config();

const defaultWorkoutModel = mongoose.model<DefaultWorkoutDocument>('DefaultWorkout', DefaultWorkoutEntity);
const exerciseModel = mongoose.model<ExerciseDocument>('Exercise', ExerciseEntity);
const workoutExerciseDayModel = mongoose.model<WorkoutExerciseDayDocument>('WorkoutExerciseDay', WorkoutExerciseDayEntity);
const workoutExerciseModel = mongoose.model<WorkoutExerciseDocument>('WorkoutExercise', WorkoutExerciseEntity);

async function readCsvFile(filePath: string): Promise<any[]> {
  const results = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data: any) => {
        if (data['Exercise'] !== '') {
          results.push(data);
        }
      })
      .on('end', () => resolve(results))
      .on('error', (error: any) => reject(error));
  });
}

async function processCsvData(data: any): Promise<WorkoutExerciseDay[]> {
  const groupedByDay = groupExercisesByDay(data);

  const workoutExerciseDays: WorkoutExerciseDay[] = [];

  for (const day of Object.keys(groupedByDay)) {
    const exercises: WorkoutExercise[] = await createWorkoutExercises(groupedByDay[day]);
    const workoutExerciseDay = new workoutExerciseDayModel({
      day: parseInt(day, 10),
      exercises,
    });
    workoutExerciseDays.push(workoutExerciseDay);
  }

  return workoutExerciseDays;

}

function groupExercisesByDay(data: any[]) {
  return data.reduce((acc, curr) => {
    const day = parseInt(curr.Day, 10);
    if (!acc[day]) {
      acc[day] = [];
    }
    acc[day].push(curr);
    return acc;
  }, {});
}

async function createWorkoutExercises(exerciseData: any[]): Promise<WorkoutExercise[]> {
  const workoutExercises: WorkoutExercise[] = [];

  for (let i = 0; i < exerciseData.length; i++) {
    const exerciseInfo = exerciseData[i];

    const exercise: Exercise = await exerciseModel.findOne({ name: exerciseInfo['Exercise'] }).exec();
    if (!exercise) {
      throw new Error(`Exercise not found : ${exerciseInfo['Exercise']}`);
    }

    const workoutExercise = new workoutExerciseModel({
      order: i + 1,
      exercise: new mongoose.Types.ObjectId(exercise._id.toString()),
      sets: parseInt(exerciseInfo.sets, 10),
      reps: parseInt(exerciseInfo.reps, 10),
      rest: convertRestTime(exerciseInfo['Rest']),
      type: exerciseInfo['Type'] || 'Normalset',
    });

    workoutExercises.push(workoutExercise);
  }

  return workoutExercises;
}

function convertRestTime(rest: string): number {
  if (rest.endsWith('m')) {
    return parseInt(rest.replace('m', ''), 10) * 60;
  }
  return parseInt(rest.replace('s', ''), 10);
}

function extractWorkoutName(filePath: string): string {
  const parts = filePath.split('/');
  const fileName = parts[parts.length - 1];
  return fileName.replace('.csv', '');
}

async function insertData(): Promise<void> {
  try {

    const dayFiles = [
      'data/workouts/1D-GYM.csv',
      'data/workouts/2D-GYM.csv',
      'data/workouts/3D-GYM.csv',
      'data/workouts/4D-GYM.csv',
      'data/workouts/5D-GYM.csv',
      'data/workouts/6D-GYM.csv',
      'data/workouts/1D-HOME.csv',
      'data/workouts/2D-HOME.csv',
      'data/workouts/3D-HOME.csv',
      'data/workouts/4D-HOME.csv',
      'data/workouts/5D-HOME.csv',
      'data/workouts/6D-HOME.csv',
    ];

    const dataToInsert = [];

    for (const filePath of dayFiles) {
      const csvFilePath = path.resolve(__dirname, filePath);
      const csvData = await readCsvFile(csvFilePath);
      const exerciseDays = await processCsvData(csvData);
      const defaultWorkout = {
        name: extractWorkoutName(filePath),
        exerciseDays,
      };
      dataToInsert.push(defaultWorkout);
      console.log(`processing done for : ${filePath}`);
    }

    console.log('dataToInsert', dataToInsert);

    const result = await defaultWorkoutModel.insertMany(dataToInsert, { lean: true });

    console.log(`${result.length} documents inserted`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
}


(async () => {
  await mongoose
    .connect(process.env.MONGO_URI!)
    .then(() => {
      console.log('Connected to MongoDB');
      insertData().then(() =>
        console.log('DefaultWorkout data seeded to the database.'),
      );
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
    });
})();
