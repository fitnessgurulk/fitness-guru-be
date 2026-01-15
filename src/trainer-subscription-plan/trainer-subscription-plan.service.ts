import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { TrainerSubscriptionPlan, TrainerSubscriptionPlanDocument } from './entities/trainer-subscription-plan.entity';
import { Model } from 'mongoose';

@Injectable()
export class TrainerSubscriptionPlanService {
  private readonly logger = new Logger(TrainerSubscriptionPlanService.name);

  constructor(
    @InjectModel(TrainerSubscriptionPlan.name)
    private trainerSubscriptionPlanModel: Model<TrainerSubscriptionPlanDocument>,
  ) {
  }

  async getAllTrainerSubscriptionPlans() {
    try {
      return await this.trainerSubscriptionPlanModel.find().exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getTrainerSubscriptionPlanById(id: string) {
    try {
      const plan = await this.trainerSubscriptionPlanModel.findOne({ _id: id }).exec();

      if (!plan) {
        return Promise.reject(new NotFoundException('Trainer subscription plan not found!'));
      }

      return plan;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
