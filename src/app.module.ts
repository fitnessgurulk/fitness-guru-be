import { Module, ValidationPipe } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClientModule } from './client/client.module';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { HttpExceptionFilter } from '../lib/filters/http-exepection.filter';
import * as Joi from 'joi';
import { ConfigModule } from '@nestjs/config';
import { TrainerModule } from './trainer/trainer.module';
import { TrainerRequestModule } from './trainer-request/trainer-request.module';
import { WorkoutModule } from './workout/workout.module';
import { MealPlanModule } from './meal-plan/meal-plan.module';
import { TrainerPackageModule } from './trainer-package/trainer-package.module';
import { AuthModule } from './auth/auth.module';
import { ExternalClientModule } from './external-client/external-client.module';
import { LogWorkoutModule } from './log-workout/log-workout.module';
import { ClientSubscriptionModule } from './client-subscription/client-subscription.module';
import { TrainerSubscriptionModule } from './trainer-subscription/trainer-subscription.module';
import { ClientSubscriptionPlanModule } from './client-subscription-plan/client-subscription-plan.module';
import { TrainerSubscriptionPlanModule } from './trainer-subscription-plan/trainer-subscription-plan.module';
import { PaymentModule } from './payment/payment.module';
import { NotificationModule } from './notification/notification.module';
import { TrainerPlanTemplateModule } from './trainer-plan-template/trainer-plan-template.module';
import * as dotenv from 'dotenv';

dotenv.config();

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI),
    ConfigModule.forRoot({
      validationSchema: Joi.object({
        PORT: Joi.number().required(),
        MONGO_URI: Joi.string().required(),
        JWT_VERIFICATION_ACCESS_TOKEN_SECRET: Joi.string().required(),
        JWT_VERIFICATION_ACCESS_TOKEN_EXPIRATION_TIME: Joi.string().required(),
        JWT_VERIFICATION_REFRESH_TOKEN_SECRET: Joi.string().required(),
        JWT_VERIFICATION_REFRESH_TOKEN_EXPIRATION_TIME: Joi.string().required(),
        FIREBASE_SERVICE_ACCOUNT: Joi.string().optional(),
      }),
    }),
    ClientModule,
    TrainerModule,
    TrainerRequestModule,
    WorkoutModule,
    MealPlanModule,
    TrainerPackageModule,
    AuthModule,
    ExternalClientModule,
    LogWorkoutModule,
    ClientSubscriptionModule,
    TrainerSubscriptionModule,
    ClientSubscriptionPlanModule,
    TrainerSubscriptionPlanModule,
    PaymentModule,
    NotificationModule,
    TrainerPlanTemplateModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        transform: true,
        transformOptions: { enableImplicitConversion: true },
        forbidNonWhitelisted: true,
        whitelist: true,
      }),
    },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {
}
