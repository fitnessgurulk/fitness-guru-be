import { Module } from '@nestjs/common';
import { TrainerRequestService } from './trainer-request.service';
import { TrainerRequestController } from './trainer-request.controller';
import { MongooseModule } from '@nestjs/mongoose';
import {
  TrainerRequest,
  TrainerRequestEntity,
} from './entities/trainer-request.entity';
import {
  ScheduleReRequest,
  ScheduleReRequestEntity,
} from './entities/schedule-re-request.entity';
import { JwtUtilityService } from '../../lib/services/jwt/jwt-utility.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ClientService } from '../client/client.service';
import { Trainer, TrainerEntity } from '../trainer/entities/trainer.entity';
import { Client, ClientEntity } from '../client/entities/client.entity';
import { TrainerService } from '../trainer/trainer.service';
import { Utils } from '../../lib/utils';
import { AWSS3Service } from '../../lib/services/aws-s3-service/aws-s3-service';
import { PdfService } from '../../lib/services/pdf-service/pdf.service';
import { TrainerSubscriptionService } from '../trainer-subscription/trainer-subscription.service';
import { TrainerSubscriptionPlanService } from '../trainer-subscription-plan/trainer-subscription-plan.service';
import {
  TrainerSubscription,
  TrainerSubscriptionEntity,
} from '../trainer-subscription/entities/trainer-subscription.entity';
import {
  TrainerSubscriptionPlan,
  TrainerSubscriptionPlanEntity,
} from '../trainer-subscription-plan/entities/trainer-subscription-plan.entity';
import {
  ClientSubscription,
  ClientSubscriptionEntity,
} from '../client-subscription/entities/client-subscription.entity';
import {
  ClientSubscriptionPlan,
  ClientSubscriptionPlanEntity,
} from '../client-subscription-plan/entities/client-subscription-plan.entity';
import { ClientSubscriptionService } from '../client-subscription/client-subscription.service';
import { ClientSubscriptionPlanService } from '../client-subscription-plan/client-subscription-plan.service';
import { MealPlan, MealPlanEntity } from '../meal-plan/entities/meal-plan.entity';
import { Workout, WorkoutEntity } from '../workout/entities/workout.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TrainerRequest.name, schema: TrainerRequestEntity },
      { name: Trainer.name, schema: TrainerEntity },
      { name: Client.name, schema: ClientEntity },
      { name: TrainerSubscription.name, schema: TrainerSubscriptionEntity },
      { name: TrainerSubscriptionPlan.name, schema: TrainerSubscriptionPlanEntity },
      { name: ClientSubscription.name, schema: ClientSubscriptionEntity },
      { name: ClientSubscriptionPlan.name, schema: ClientSubscriptionPlanEntity },
      { name: ScheduleReRequest.name, schema: ScheduleReRequestEntity },
      { name: MealPlan.name, schema: MealPlanEntity },
      { name: Workout.name, schema: WorkoutEntity },
    ]),
  ],
  controllers: [TrainerRequestController],
  providers: [
    TrainerRequestService,
    JwtUtilityService,
    JwtService,
    ConfigService,
    ClientService,
    TrainerService,
    Utils,
    AWSS3Service,
    PdfService,
    TrainerSubscriptionService,
    TrainerSubscriptionPlanService,
    ClientSubscriptionService,
    ClientSubscriptionPlanService,
  ],
})
export class TrainerRequestModule {
}
