import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { ExerciseDocument, ExerciseEntity } from '../../src/workout/entities/exercise.entity';

dotenv.config();

const ExerciseModel = mongoose.model<ExerciseDocument>('Exercise', ExerciseEntity);

async function insertData(): Promise<void> {
  try {
    const currentDate = new Date();

    const dataToInsert = [
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000001'),
        name: 'Leg Extensions',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000002'),
        name: 'Incline Leg Press',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000003'),
        name: 'Lying Leg Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000004'),
        name: 'Incline Dumbbell Bench Press',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000005'),
        name: 'Supinated Lat Pull Down',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000006'),
        name: 'Machine Chest Flys',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000007'),
        name: 'Seated Wide Grip Rows',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000008'),
        name: 'Standing Dumbbell Lateral Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000009'),
        name: 'Standing Calf Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000010'),
        name: 'Tricep Push Down',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000011'),
        name: 'Dumbbell Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000012'),
        name: 'Smith Machine Back Squat',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000013'),
        name: 'Dumbbell Wrist Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000014'),
        name: 'Knee Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000015'),
        name: 'Barbell Romanian Dead Lift',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000016'),
        name: 'Overhead Dumbbell Tricep Extensions',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000017'),
        name: 'Ez Bar Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000018'),
        name: 'Seated Lateral Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000019'),
        name: 'Seated Calf Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000020'),
        name: 'Machine Ab Crunch',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000021'),
        name: 'Seated Leg Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000022'),
        name: 'Pronated Lat Pull Down',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000023'),
        name: 'Barbell Skull Crusher',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000024'),
        name: 'Incline Dumbbell Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000025'),
        name: 'Barbell Good Mornings',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000026'),
        name: 'Bent Over Lateral Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000027'),
        name: 'Dumbbell Shrugs',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000028'),
        name: 'Straight Bar Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000029'),
        name: 'Single Arm Dumbbell Row',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000030'),
        name: 'Lying Down Ez Bar Tricep Extension',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000031'),
        name: 'Mid Chest Cable Cross Over',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000032'),
        name: 'Back Squat',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000033'),
        name: 'Incline Machine Chest Press',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000034'),
        name: 'Seated Lateral Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000035'),
        name: 'Standing Calf Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000036'),
        name: 'Single Arm Dumbbell Row',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000037'),
        name: 'Barbell Shrugs',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000038'),
        name: 'Ez Bar Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000039'),
        name: 'Dumbbell Wrist Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000040'),
        name: 'Barbell Romanian Dead Lift',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000041'),
        name: 'Pronated Lat Pull Down',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000042'),
        name: 'Bent Over Lateral Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000043'),
        name: 'Dumbbell Hammer Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000044'),
        name: 'Incline Bench Press',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000045'),
        name: 'Seated Dumbbell Shoulder Press',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000046'),
        name: 'Overhead Dumbbell Tricep Extensions',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000047'),
        name: 'Seated Lateral Raises',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000048'),
        name: 'Bent Over Barbell Rows',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000049'),
        name: 'Straight Bar Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000050'),
        name: 'Dumbbell Hammer Curls',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000051'),
        name: 'Back Squat',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000052'),
        name: 'Barbell Good Mornings',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000053'),
        name: 'Leg Extensions',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000054'),
        name: 'Incline Dumbbell Bench Press',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000055'),
        name: 'Overhead EZ Bar Tricep Extensions',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000056'),
        name: 'Close Grip Push Ups',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000057'),
        name: 'Smith Machine Back Squat',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311812000058'),
        name: 'Dumbbell RDL',
        createdAt: currentDate,
        updatedAt: currentDate,
      },
    ];

    const result = await ExerciseModel.insertMany(dataToInsert, { lean: true });

    console.log(`${result.length} documents inserted`);

    await mongoose.connection.close();
    return Promise.resolve();
  } catch (error) {
    console.error('Error:', error);
    return Promise.reject(error);
  }
}

(async () => {
  await mongoose
    .connect(process.env.MONGO_URI!)
    .then(() => {
      console.log('Connected to MongoDB');
      insertData().then(() =>
        console.log('Exercise data seeded to the database.'),
      );
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
    });
})();
