import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import * as fs from 'fs-extra';
import { DefaultWorkoutDocument, DefaultWorkoutEntity } from '../../src/workout/entities/default-workout.entity';

dotenv.config();

const defaultWorkoutModel = mongoose.model<DefaultWorkoutDocument>('DefaultWorkout', DefaultWorkoutEntity);

async function readJsonFileAndGetJSONData(filePath: string) {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    const jsonData = JSON.parse(data);
    const currentDate = new Date();
    return { ...jsonData, createdAt: currentDate, updatedAt: currentDate };
  } catch (error) {
    console.error('Error reading JSON file:', error);
    throw error;
  }
}

async function insertData(): Promise<void> {
  try {

    const dayFiles = [
      './seed/files/workouts/day_1.json',
      './seed/files/workouts/day_2.json',
      './seed/files/workouts/day_3.json',
      './seed/files/workouts/day_4.json',
      './seed/files/workouts/day_5.json',
      './seed/files/workouts/day_6.json',
    ];

    const dataToInsert = [];

    for (const filePath of dayFiles) {
      const jsonData = await readJsonFileAndGetJSONData(filePath);
      if (jsonData) {
        dataToInsert.push(jsonData);
      }
    }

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
