import { Module } from '@nestjs/common';
import { ExternalClientService } from './external-client.service';
import { ExternalClientController } from './external-client.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { ExternalClient, ExternalClientEntity } from './entities/external-client.entity';
import { JwtUtilityService } from '../../lib/services/jwt/jwt-utility.service';
import { JwtService } from '@nestjs/jwt';
import { TrainerService } from '../trainer/trainer.service';
import { ClientService } from '../client/client.service';
import { ConfigService } from '@nestjs/config';
import { Client, ClientEntity } from '../client/entities/client.entity';
import { Utils } from '../../lib/utils';
import { Trainer, TrainerEntity } from '../trainer/entities/trainer.entity';
import { AWSS3Service } from '../../lib/services/aws-s3-service/aws-s3-service';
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
import { ClientSubscriptionPlanService } from '../client-subscription-plan/client-subscription-plan.service';
import {
  ClientSubscription,
  ClientSubscriptionEntity,
} from '../client-subscription/entities/client-subscription.entity';
import {
  ClientSubscriptionPlan,
  ClientSubscriptionPlanEntity,
} from '../client-subscription-plan/entities/client-subscription-plan.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ExternalClient.name, schema: ExternalClientEntity },
      { name: Trainer.name, schema: TrainerEntity },
      { name: Client.name, schema: ClientEntity },
      { name: TrainerSubscription.name, schema: TrainerSubscriptionEntity },
      { name: TrainerSubscriptionPlan.name, schema: TrainerSubscriptionPlanEntity },
      { name: ClientSubscription.name, schema: ClientSubscriptionEntity },
      { name: ClientSubscriptionPlan.name, schema: ClientSubscriptionPlanEntity },
    ]),
  ],
  controllers: [ExternalClientController],
  providers: [ExternalClientService,
    JwtUtilityService,
    JwtService,
    ClientService,
    TrainerService,
    ConfigService,
    Utils,
    AWSS3Service,
    TrainerSubscriptionService,
    TrainerSubscriptionPlanService,
    ClientSubscriptionService,
    ClientSubscriptionPlanService,
  ],
})
export class ExternalClientModule {
}
