import { Module } from '@nestjs/common';
import { LogWorkoutService } from './log-workout.service';
import { LogWorkoutController } from './log-workout.controller';
import { LogWorkout, LogWorkoutEntity } from './entities/log-workout.entity';
import { Trainer, TrainerEntity } from '../trainer/entities/trainer.entity';
import { Client, ClientEntity } from '../client/entities/client.entity';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtUtilityService } from '../../lib/services/jwt/jwt-utility.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ClientService } from '../client/client.service';
import { TrainerService } from '../trainer/trainer.service';
import { Utils } from '../../lib/utils';
import { AWSS3Service } from '../../lib/services/aws-s3-service/aws-s3-service';
import { WorkoutService } from '../workout/workout.service';
import { Workout, WorkoutEntity } from '../workout/entities/workout.entity';
import { Exercise, ExerciseEntity } from '../workout/entities/exercise.entity';
import { DefaultWorkout, DefaultWorkoutEntity } from '../workout/entities/default-workout.entity';
import { PdfService } from '../../lib/services/pdf-service/pdf.service';
import { ExternalClientWorkout, ExternalClientWorkoutEntity } from '../workout/entities/external-client-workout.entity';
import { ExternalClientService } from '../external-client/external-client.service';
import { ExternalClient, ExternalClientEntity } from '../external-client/entities/external-client.entity';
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
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    NotificationModule,
    MongooseModule.forFeature([
      { name: LogWorkout.name, schema: LogWorkoutEntity },
      { name: Trainer.name, schema: TrainerEntity },
      { name: Client.name, schema: ClientEntity },
      { name: Workout.name, schema: WorkoutEntity },
      { name: ExternalClientWorkout.name, schema: ExternalClientWorkoutEntity },
      { name: Exercise.name, schema: ExerciseEntity },
      { name: DefaultWorkout.name, schema: DefaultWorkoutEntity },
      { name: ExternalClient.name, schema: ExternalClientEntity },
      { name: TrainerSubscription.name, schema: TrainerSubscriptionEntity },
      { name: TrainerSubscriptionPlan.name, schema: TrainerSubscriptionPlanEntity },
      { name: ClientSubscription.name, schema: ClientSubscriptionEntity },
      { name: ClientSubscriptionPlan.name, schema: ClientSubscriptionPlanEntity },
    ]),
  ],
  controllers: [LogWorkoutController],
  providers: [
    LogWorkoutService,
    JwtUtilityService,
    JwtService,
    ConfigService,
    ClientService,
    TrainerService,
    Utils,
    AWSS3Service,
    WorkoutService,
    PdfService,
    ExternalClientService,
    TrainerSubscriptionService,
    TrainerSubscriptionPlanService,
    ClientSubscriptionService,
    ClientSubscriptionPlanService,
  ],
})
export class LogWorkoutModule {
}
