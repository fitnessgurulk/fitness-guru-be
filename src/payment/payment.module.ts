import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { ConfigService } from '@nestjs/config';
import { TrainerSubscriptionPlanService } from '../trainer-subscription-plan/trainer-subscription-plan.service';
import { ClientSubscriptionService } from '../client-subscription/client-subscription.service';
import { ClientSubscriptionPlanService } from '../client-subscription-plan/client-subscription-plan.service';
import { TrainerSubscriptionService } from '../trainer-subscription/trainer-subscription.service';
import { ClientSubscriptionPlan, ClientSubscriptionPlanEntity } from '../client-subscription-plan/entities/client-subscription-plan.entity';
import { TrainerSubscription, TrainerSubscriptionEntity } from '../trainer-subscription/entities/trainer-subscription.entity';
import { ClientSubscription, ClientSubscriptionEntity } from '../client-subscription/entities/client-subscription.entity';
import { MongooseModule } from '@nestjs/mongoose';
import { TrainerSubscriptionPlan, TrainerSubscriptionPlanEntity } from '../trainer-subscription-plan/entities/trainer-subscription-plan.entity';
import { JwtUtilityService } from 'lib/services/jwt/jwt-utility.service';
import { JwtService } from '@nestjs/jwt';
import { TrainerService } from '../trainer/trainer.service';
import { ClientService } from '../client/client.service';
import { Client, ClientEntity } from '../client/entities/client.entity';
import { Trainer, TrainerEntity } from '../trainer/entities/trainer.entity';
import { Utils } from 'lib/utils';
import { AWSS3Service } from 'lib/services/aws-s3-service/aws-s3-service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TrainerSubscription.name, schema: TrainerSubscriptionEntity },
      { name: ClientSubscription.name, schema: ClientSubscriptionEntity },
      { name: TrainerSubscriptionPlan.name, schema: TrainerSubscriptionPlanEntity },
      { name: ClientSubscriptionPlan.name, schema: ClientSubscriptionPlanEntity },
      { name: Trainer.name, schema: TrainerEntity },
      { name: Client.name, schema: ClientEntity },
    ]),
  ],
  controllers: [PaymentController],
  providers: [
    PaymentService,
    ConfigService,
    TrainerSubscriptionService,
    ClientSubscriptionService,
    ClientSubscriptionPlanService,
    TrainerSubscriptionPlanService,
    JwtUtilityService,
    JwtService,
    ClientService,
    TrainerService,
    Utils,
    AWSS3Service
  ],
})
export class PaymentModule {}

