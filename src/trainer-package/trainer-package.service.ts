import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateTrainerPackageDto } from './dto/create-trainer-package.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import mongoose from 'mongoose';
import {
  TrainerPackage,
  TrainerPackageDocument,
} from './entities/trainer-package.entity';

@Injectable()
export class TrainerPackageService {
  private readonly logger = new Logger(TrainerPackageService.name);

  constructor(
    @InjectModel(TrainerPackage.name)
    private trainerPackageModel: Model<TrainerPackageDocument>,
  ) {
  }

  async create(
    trainerId: string,
    createTrainerPackageDto: CreateTrainerPackageDto,
  ) {
    try {
      const createdTrainerPackage = new this.trainerPackageModel({
        ...createTrainerPackageDto,
        trainerId: new mongoose.Types.ObjectId(trainerId),
      });

      return await createdTrainerPackage.save();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getPackagesByTrainerId(trainerId: string) {
    try {
      return await this.trainerPackageModel
        .find({ trainerId, isActive: true })
        .exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async update(
    packageId: string,
    trainerId: string,
    updateTrainerPackageDto: CreateTrainerPackageDto,
  ) {
    try {
      const updatedPackage = await this.trainerPackageModel.findOneAndUpdate(
        { _id: packageId, trainerId },
        { ...updateTrainerPackageDto },
        { new: true },
      );

      if (!updatedPackage) {
        return Promise.reject(new NotFoundException('Package not found!'));
      }

      return updatedPackage;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async deactivate(packageId: string, trainerId: string) {
    try {
      const deactivatedPackage = await this.trainerPackageModel.findOneAndUpdate(
        { _id: packageId, trainerId },
        { isActive: false },
        { new: true },
      );

      if (!deactivatedPackage) {
        return Promise.reject(new Error('Package not found!'));
      }

      return deactivatedPackage;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
