import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { MealItem, MealItemEntity } from '../../src/meal-plan/entities/meal-item.entity';
import { MealItemUnit } from '../../lib/common/enum';

dotenv.config();

const MealItemModel = mongoose.model<MealItem>('MealItem', MealItemEntity);

async function insertData(): Promise<void> {
  try {
    const currentDate = new Date();

    const dataToInsert = [
      {
        _id: new mongoose.Types.ObjectId('65ceedf6c44ee037e1000001'),
        name: 'Full Egg',
        unit: MealItemUnit.Item,
        unitAmount: 1,
        calPerUnit: 100,
        createdAt: currentDate,
        updatedAt: currentDate,
      },
      {
        _id: new mongoose.Types.ObjectId('65ceedf6c44ee037e1000002'),
        name: 'Chicken',
        unit: MealItemUnit.Gram,
        unitAmount: 100,
        calPerUnit: 100,
        createdAt: currentDate,
        updatedAt: currentDate,
      },
    ];

    const result = await MealItemModel.insertMany(dataToInsert, { lean: true });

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
        console.log('MealItem data seeded to the database.'),
      );
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
    });
})();
