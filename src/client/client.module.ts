import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClientController } from './client.controller';
import { ClientService } from './client.service';
import { Client, ClientEntity } from './entities/client.entity';
import { JwtUtilityService } from '../../lib/services/jwt/jwt-utility.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TrainerService } from '../trainer/trainer.service';
import { Trainer, TrainerEntity } from '../trainer/entities/trainer.entity';
import { Utils } from '../../lib/utils';
import { AWSS3Service } from '../../lib/services/aws-s3-service/aws-s3-service';
import { TrainerSubscriptionService } from '../trainer-subscription/trainer-subscription.service';
import {
  TrainerSubscription,
  TrainerSubscriptionEntity,
} from '../trainer-subscription/entities/trainer-subscription.entity';
import { TrainerSubscriptionPlanService } from '../trainer-subscription-plan/trainer-subscription-plan.service';
import {
  TrainerSubscriptionPlan,
  TrainerSubscriptionPlanEntity,
} from '../trainer-subscription-plan/entities/trainer-subscription-plan.entity';
import { ClientSubscriptionService } from '../client-subscription/client-subscription.service';
import {
  ClientSubscription,
  ClientSubscriptionEntity,
} from '../client-subscription/entities/client-subscription.entity';
import { ClientSubscriptionPlanService } from '../client-subscription-plan/client-subscription-plan.service';
import {
  ClientSubscriptionPlan,
  ClientSubscriptionPlanEntity,
} from '../client-subscription-plan/entities/client-subscription-plan.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Client.name, schema: ClientEntity },
      { name: Trainer.name, schema: TrainerEntity },
      { name: TrainerSubscription.name, schema: TrainerSubscriptionEntity },
      { name: TrainerSubscriptionPlan.name, schema: TrainerSubscriptionPlanEntity },
      { name: ClientSubscription.name, schema: ClientSubscriptionEntity },
      { name: ClientSubscriptionPlan.name, schema: ClientSubscriptionPlanEntity },
    ]),
  ],
  controllers: [ClientController],
  providers: [
    ClientService,
    JwtUtilityService,
    JwtService,
    ConfigService,
    TrainerService,
    Utils,
    AWSS3Service,
    TrainerSubscriptionService,
    TrainerSubscriptionPlanService,
    ClientSubscriptionService,
    ClientSubscriptionPlanService,
  ],
  exports: [ClientService],
})
export class ClientModule {
}
