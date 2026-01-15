import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { ExerciseDocument, ExerciseEntity } from '../src/workout/entities/exercise.entity';
import { AWSS3Service } from '../lib/services/aws-s3-service/aws-s3-service';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as csv from 'csv-parser';

dotenv.config();

const ExerciseModel = mongoose.model<ExerciseDocument>('Exercise', ExerciseEntity);

const awsS3Service = new AWSS3Service(new ConfigService());

async function readCsvFile(filePath: string): Promise<any[]> {
  const results = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        results.push(data);
      })
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

async function processCsvData(data: any) {
  const currentDate = new Date();
  const exerciseGifName = `${data['Name']}.gif`;

  console.log('exerciseGifName', exerciseGifName);

  let gifPath = path.resolve(__dirname, `files/exercise-gifs/${exerciseGifName}`);

  if (!fs.existsSync(gifPath)) {
    gifPath = path.resolve(__dirname, `files/exercise-gifs/placeholder.gif`);
  }

  const fileBuffer = fs.readFileSync(gifPath);
  const fileType = 'image/gif';
  const key = `exercises/${exerciseGifName}`;

  const url = await awsS3Service.uploadFileWithSignedUrl(fileBuffer, key, fileType);


  return {
    _id: new mongoose.Types.ObjectId(),
    name: data['Name'],
    number: data['Number'],
    description: data['Description'],
    url,
    createdAt: currentDate,
    updatedAt: currentDate,
  };
}

async function insertData(): Promise<void> {
  try {
    const csvFilePath = path.resolve(__dirname, 'data/exercise-data.csv');

    const csvData = await readCsvFile(csvFilePath);

    const dataToInsert: any[] = [];

    for (const item of csvData) {
      const processedData = await processCsvData(item);
      dataToInsert.push(processedData);
    }

    // const dataToInsert = await Promise.all(csvData.map(processCsvData));

    console.log('dataToInsert', dataToInsert);

    const result = await ExerciseModel.insertMany(dataToInsert, { lean: true });

    console.log(`${result.length} documents inserted`);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    throw new Error(error);
  }
}

(async () => {
  await mongoose
    .connect(process.env.MONGO_URI!)
    .then(() => {
      console.log('Connected to MongoDB');
      insertData().then(() =>
        console.log('Exercise data seeded to the database.'),
      )
        .catch((error) => {
          console.error('Error inserting data:', error);
        });
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
    });
})();
