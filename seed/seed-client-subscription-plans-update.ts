import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import {
  ClientSubscriptionPlanDocument,
  ClientSubscriptionPlanEntity,
} from '../src/client-subscription-plan/entities/client-subscription-plan.entity';

dotenv.config();

const ClientSubscriptionPlanModel = mongoose.model<ClientSubscriptionPlanDocument>('ClientSubscriptionPlan', ClientSubscriptionPlanEntity);

async function updateData(): Promise<void> {
  try {
    const currentDate = new Date();

    const plansToUpdate = [
      {
        _id: new mongoose.Types.ObjectId('6648633a2e50311813000002'),
        name: 'Premium',
        benefits: [
          'Unlimited Access to FG Workout Generator',
          'Unlimited Access to FG Meal Selector',
          'Personalised Workout Programs',
          'Custom Nutrition Plans',
          'Plans Upgrade Every 30 Days',
          'Track Progress & Monitor Results',
          'Priority Support & Adjustments',
        ],
        price: 3500,
      },
    ];

    for (const plan of plansToUpdate) {
      const { _id, ...updateFields } = plan;
      await ClientSubscriptionPlanModel.updateOne(
        { _id },
        { $set: { ...updateFields, updatedAt: currentDate } },
      );
    }

    console.log(`${plansToUpdate.length} documents updated`);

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
      updateData().then(() =>
        console.log('Client subscription plan data updated in the database.'),
      );
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
    });
})();
