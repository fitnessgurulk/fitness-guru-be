import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSubscriptionPlan, ClientSubscriptionPlanDocument } from './entities/client-subscription-plan.entity';
import { Model } from 'mongoose';

@Injectable()
export class ClientSubscriptionPlanService {
  private readonly logger = new Logger(ClientSubscriptionPlanService.name);

  constructor(
    @InjectModel(ClientSubscriptionPlan.name)
    private clientSubscriptionPlanModel: Model<ClientSubscriptionPlanDocument>,
  ) {
  }

  async getAllClientSubscriptionPlans() {
    try {
      return await this.clientSubscriptionPlanModel.find().exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getClientSubscriptionPlanById(id: string) {
    try {
      const plan = await this.clientSubscriptionPlanModel.findOne({ _id: id }).exec();

      if (!plan) {
        return Promise.reject(new NotFoundException('Client subscription plan not found!'));
      }

      return plan;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
