import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import {
  TrainerSubscriptionPlanDocument,
  TrainerSubscriptionPlanEntity,
} from '../src/trainer-subscription-plan/entities/trainer-subscription-plan.entity';

dotenv.config();

const TrainerSubscriptionPlanModel = mongoose.model<TrainerSubscriptionPlanDocument>('TrainerSubscriptionPlan', TrainerSubscriptionPlanEntity);

async function insertData(): Promise<void> {
  try {
    const currentDate = new Date();

    const dataToInsert = [
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311813000003'),
        name: 'Basic',
        benefits: [
          'Use up to 10 clients',
        ],
        price: 980,
        memberCount: 10,
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311813000004'),
        name: 'Standard',
        benefits: [
          'Use up to 25 clients',
        ],
        price: 1700,
        memberCount: 25,
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311813000005'),
        name: 'Premium',
        benefits: [
          'Use up to 50 clients',
        ],
        price: 2600,
        memberCount: 50,
        createdAt: currentDate,
        updatedAt: currentDate,
      },
    ];

    const result = await TrainerSubscriptionPlanModel.insertMany(dataToInsert, { lean: true });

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
        console.log('Trainer subscription plan data seeded to the database.'),
      );
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
    });
})();
