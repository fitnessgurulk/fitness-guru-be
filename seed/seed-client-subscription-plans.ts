import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import {
  ClientSubscriptionPlanDocument,
  ClientSubscriptionPlanEntity,
} from '../src/client-subscription-plan/entities/client-subscription-plan.entity';

dotenv.config();

const ClientSubscriptionPlanModel = mongoose.model<ClientSubscriptionPlanDocument>('ClientSubscriptionPlan', ClientSubscriptionPlanEntity);

async function insertData(): Promise<void> {
  try {
    const currentDate = new Date();

    const dataToInsert = [
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311813000001'),
        name: 'Standard',
        benefits: [
          'Calculate your BMR & DCI.',
          'Unlimited access to Fitness Guru Meal Generator.',
          'Unlimited access to Fitness Guru Workout Generator.',
          '1 Professionally drafted workout routine based on your experience level.',
        ],
        price: 2600,
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311813000002'),
        name: 'Premium',
        benefits: [
          'Calculate your BMR & DCI.',
          'Unlimited access to Fitness Guru Meal Generator.',
          'Unlimited access to Fitness Guru Workout Generator.',
          'Continues Professionally drafted workout routine based on your expertise level.',
          'Continues Professionally drafted meal plans based on your body statistics.',
        ],
        price: 3500,
        createdAt: currentDate,
        updatedAt: currentDate,
      },
    ];

    const result = await ClientSubscriptionPlanModel.insertMany(dataToInsert, { lean: true });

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
        console.log('Client subscription plan data seeded to the database.'),
      );
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
    });
})();
