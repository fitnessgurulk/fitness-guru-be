import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { MealItem, MealItemEntity } from '../src/meal-plan/entities/meal-item.entity';
import { MealItemUnit } from '../lib/common/enum';
import * as fs from 'fs';
import * as path from 'path';
import * as csv from 'csv-parser';
import { AWSS3Service } from '../lib/services/aws-s3-service/aws-s3-service';
import { ConfigService } from '@nestjs/config';

dotenv.config();

const MealItemModel = mongoose.model<MealItem>('MealItem', MealItemEntity);

const awsS3Service = new AWSS3Service(new ConfigService());

async function readCsvFile(filePath: string): Promise<any[]> {
  const results = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        if (data['Meal Id'] !== '') {
          results.push(data);
        }
      })
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

async function processCsvData(data: any) {
  const currentDate = new Date();
  const mealImageName = `${data['Meal Id']}.${data['ur']}.png`;

  console.log('mealImageName', mealImageName);

  const imagePath = path.resolve(__dirname, `files/meal-images/${mealImageName}`);
  let url = '';

  if (fs.existsSync(imagePath)) {
    const fileBuffer = fs.readFileSync(imagePath);
    const fileType = 'image/png';
    const key = `meal-items/${mealImageName}`;

    url = await awsS3Service.uploadFileWithSignedUrl(fileBuffer, key, fileType);
  }

  return {
    _id: new mongoose.Types.ObjectId(),
    name: data['ur'],
    unit: MealItemUnit.Gram,
    unitAmount: 100,
    calPerUnit: parseFloat(data['Calories (kcal)']),
    carbs: parseFloat(data['Carbs (g)']),
    protein: parseFloat(data['Protein (g)']),
    fats: parseFloat(data['Fats (g)']),
    url,
    createdAt: currentDate,
    updatedAt: currentDate,
  };
}

async function insertData(): Promise<void> {
  try {
    const csvFilePath = path.resolve(__dirname, 'files/meal-items-data.csv');

    const csvData = await readCsvFile(csvFilePath);

    const dataToInsert = await Promise.all(csvData.map(processCsvData));

    console.log('dataToInsert', dataToInsert);

    const result = await MealItemModel.insertMany(dataToInsert, { lean: true });

    console.log(`${result.length} documents inserted`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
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