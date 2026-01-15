import { Injectable, Logger, UnprocessableEntityException } from '@nestjs/common';
import { ClientSubscription, ClientSubscriptionDocument } from './entities/client-subscription.entity';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { SubscriptionStatus } from '../../lib/common/enum';
import { ClientSubscriptionPlanService } from '../client-subscription-plan/client-subscription-plan.service';
import { CreateClientSubscriptionDto } from './dto/create-client-subscription.dto';

@Injectable()
export class ClientSubscriptionService {
  private readonly logger = new Logger(ClientSubscriptionService.name);

  constructor(
    @InjectModel(ClientSubscription.name)
    private clientSubscriptionModel: Model<ClientSubscriptionDocument>,
    private clientSubscriptionPlanService: ClientSubscriptionPlanService,
  ) {
  }

  async create(data: CreateClientSubscriptionDto, clientId: string) {
    try {

      const clientSubscriptionPlan = await this.clientSubscriptionPlanService.getClientSubscriptionPlanById(data.clientSubscriptionPlanId);

      if (!clientSubscriptionPlan) {
        return Promise.reject(new UnprocessableEntityException('Client subscription plan not found!'));
      }

      const activeSubscription = await this.getClientSubscriptionByClientIdAndStatus(clientId, SubscriptionStatus.Active);

      if (activeSubscription) {
        return Promise.reject(new UnprocessableEntityException('There is already activated subscription!'));
      }

      const filter = {
        clientId: new mongoose.Types.ObjectId(clientId),
        clientSubscriptionPlanId: new mongoose.Types.ObjectId(data.clientSubscriptionPlanId),
        status: SubscriptionStatus.PaymentPending,
      };

      const update = {
        updatedAt: new Date(),
        $setOnInsert: {
          clientId: new mongoose.Types.ObjectId(clientId),
          clientSubscriptionPlanId: data.clientSubscriptionPlanId,
          status: SubscriptionStatus.PaymentPending,
          createdAt: new Date(),
        },
      };

      const options = { upsert: true, new: true, setDefaultsOnInsert: true };

      return await this.clientSubscriptionModel
        .findOneAndUpdate(filter, update, options)
        .populate('clientSubscriptionPlanId')
        .exec();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getClientSubscriptionByClientIdAndStatus(clientId: string, status: SubscriptionStatus) {
    try {
      return await this.clientSubscriptionModel.findOne({ clientId, status }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getClientSubscriptionById(clientSubscriptionId: string) {
    try {
      return await this.clientSubscriptionModel.findOne({ _id: clientSubscriptionId }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  // todo: test this
  async updateClientSubscription(clientSubscriptionId: string, data: any) {
    try {
      return await this.clientSubscriptionModel.findByIdAndUpdate(clientSubscriptionId, data, { new: true }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
