import { Injectable, Logger, UnprocessableEntityException } from '@nestjs/common';
import { TrainerSubscription, TrainerSubscriptionDocument } from './entities/trainer-subscription.entity';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { SubscriptionStatus } from '../../lib/common/enum';
import { TrainerSubscriptionPlanService } from '../trainer-subscription-plan/trainer-subscription-plan.service';
import { CreateTrainerSubscriptionDto } from './dto/create-trainer-subscription.dto';

@Injectable()
export class TrainerSubscriptionService {
  private readonly logger = new Logger(TrainerSubscriptionService.name);

  constructor(
    @InjectModel(TrainerSubscription.name)
    private trainerSubscriptionModel: Model<TrainerSubscriptionDocument>,
    private trainerSubscriptionPlanService: TrainerSubscriptionPlanService,
  ) {
  }

  async create(data: CreateTrainerSubscriptionDto, trainerId: string) {
    try {

      const trainerSubscriptionPlan = await this.trainerSubscriptionPlanService.getTrainerSubscriptionPlanById(data.trainerSubscriptionPlanId);

      if (!trainerSubscriptionPlan) {
        return Promise.reject(new UnprocessableEntityException('Trainer subscription plan not found!'));
      }

      const activeSubscription = await this.getTrainerSubscriptionByTrainerIdAndStatus(trainerId, SubscriptionStatus.Active);

      if (activeSubscription) {
        return Promise.reject(new UnprocessableEntityException('There is already activated subscription!'));
      }

      const filter = {
        trainerId: new mongoose.Types.ObjectId(trainerId),
        trainerSubscriptionPlanId: new mongoose.Types.ObjectId(data.trainerSubscriptionPlanId),
        status: SubscriptionStatus.PaymentPending,
      };

      const update = {
        updatedAt: new Date(),
        $setOnInsert: {
          trainerId: new mongoose.Types.ObjectId(trainerId),
          trainerSubscriptionPlanId: new mongoose.Types.ObjectId(data.trainerSubscriptionPlanId),
          status: SubscriptionStatus.PaymentPending,
          createdAt: new Date(),
        },
      };

      const options = { upsert: true, new: true, setDefaultsOnInsert: true };

      return await this.trainerSubscriptionModel
        .findOneAndUpdate(filter, update, options)
        .populate('trainerSubscriptionPlanId')
        .exec();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getTrainerSubscriptionByTrainerIdAndStatus(trainerId: string, status: SubscriptionStatus) {
    try {
      return await this.trainerSubscriptionModel.findOne({
        trainerId,
        status,
      }).populate('trainerSubscriptionPlanId').exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getTrainerSubscriptionById(trainerSubscriptionId: string) {
    try {
      return await this.trainerSubscriptionModel.findOne({ _id: trainerSubscriptionId }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  // todo: test this
  async updateTrainerSubscription(trainerSubscriptionId: string, data: any) {
    try {
      return await this.trainerSubscriptionModel.findByIdAndUpdate(trainerSubscriptionId, data, { new: true }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

}
