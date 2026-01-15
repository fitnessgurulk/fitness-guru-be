import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { Trainer, TrainerEntity } from '../src/trainer/entities/trainer.entity';
import * as bcrypt from 'bcrypt';
import { Role } from '../lib/common/enum';

dotenv.config();

const TrainerModel = mongoose.model<Trainer>('Trainer', TrainerEntity);

async function insertData(): Promise<void> {
  try {
    const password = await bcrypt.hash('password', 10);

    const dataToInsert: Partial<Trainer>[] = [
      {
        firstName: 'Fitness',
        lastName: 'Guru',
        password,
        email: 'fitness-guru@gmail.com',
        mobileNumber: '+94776361068',
        address: 'Colombo',
        role: Role.FitnessGuru,
      },
    ];

    const result = await TrainerModel.insertMany(dataToInsert, { lean: true });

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
        console.log('Fitness guru data seeded to the database.'),
      );
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
    });
})();
