import { Module } from '@nestjs/common';
import { ClientSubscriptionPlanService } from './client-subscription-plan.service';
import { ClientSubscriptionPlanController } from './client-subscription-plan.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { ClientSubscriptionPlan, ClientSubscriptionPlanEntity } from './entities/client-subscription-plan.entity';
import { JwtUtilityService } from '../../lib/services/jwt/jwt-utility.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ClientService } from '../client/client.service';
import { TrainerService } from '../trainer/trainer.service';
import { Utils } from '../../lib/utils';
import { AWSS3Service } from '../../lib/services/aws-s3-service/aws-s3-service';
import { Trainer, TrainerEntity } from '../trainer/entities/trainer.entity';
import { Client, ClientEntity } from '../client/entities/client.entity';
import {
  TrainerSubscription,
  TrainerSubscriptionEntity,
} from '../trainer-subscription/entities/trainer-subscription.entity';
import {
  TrainerSubscriptionPlan,
  TrainerSubscriptionPlanEntity,
} from '../trainer-subscription-plan/entities/trainer-subscription-plan.entity';
import { TrainerSubscriptionService } from '../trainer-subscription/trainer-subscription.service';
import { TrainerSubscriptionPlanService } from '../trainer-subscription-plan/trainer-subscription-plan.service';
import { ClientSubscriptionService } from '../client-subscription/client-subscription.service';
import {
  ClientSubscription,
  ClientSubscriptionEntity,
} from '../client-subscription/entities/client-subscription.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ClientSubscriptionPlan.name, schema: ClientSubscriptionPlanEntity },
      { name: Trainer.name, schema: TrainerEntity },
      { name: Client.name, schema: ClientEntity },
      { name: TrainerSubscription.name, schema: TrainerSubscriptionEntity },
      { name: TrainerSubscriptionPlan.name, schema: TrainerSubscriptionPlanEntity },
      { name: ClientSubscription.name, schema: ClientSubscriptionEntity },
      { name: ClientSubscriptionPlan.name, schema: ClientSubscriptionPlanEntity },
    ]),
  ],
  controllers: [ClientSubscriptionPlanController],
  providers: [
    ClientSubscriptionPlanService,
    JwtUtilityService,
    JwtService,
    ConfigService,
    ClientService,
    TrainerService,
    Utils,
    AWSS3Service,
    TrainerSubscriptionService,
    TrainerSubscriptionPlanService,
    ClientSubscriptionService,
    ClientSubscriptionPlanService,
  ],
})
export class ClientSubscriptionPlanModule {
}
