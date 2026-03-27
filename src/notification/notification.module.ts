import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';
import { FirebaseNotificationService } from '../../lib/services/firebase-notification/firebase-notification.service';
import { JwtUtilityService } from '../../lib/services/jwt/jwt-utility.service';
import { ClientModule } from '../client/client.module';
import { TrainerModule } from '../trainer/trainer.module';
import {
  UserInAppNotification,
  UserInAppNotificationEntity,
} from './entities/user-in-app-notification.entity';

@Module({
  imports: [
    ConfigModule,
    ClientModule,
    TrainerModule,
    MongooseModule.forFeature([
      { name: UserInAppNotification.name, schema: UserInAppNotificationEntity },
    ]),
  ],
  controllers: [NotificationController],
  providers: [
    NotificationService,
    FirebaseNotificationService,
    JwtUtilityService,
    JwtService,
  ],
  exports: [NotificationService, FirebaseNotificationService],
})
export class NotificationModule {}

