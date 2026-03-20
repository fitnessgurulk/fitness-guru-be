import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type UserInAppNotificationDocument = HydratedDocument<UserInAppNotification>;

/**
 * Persists notifications shown in the mobile "Notifications" tab (workout, meal plan, admin pushes, etc.).
 */
@Schema({ timestamps: true, collection: 'user_in_app_notifications' })
export class UserInAppNotification extends Document {
  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  body: string;

  @Prop({ type: Object, default: {} })
  data?: Record<string, string>;

  @Prop({ required: false })
  imageUrl?: string;

  @Prop({ default: false })
  read: boolean;
}

export const UserInAppNotificationEntity = SchemaFactory.createForClass(UserInAppNotification);
UserInAppNotificationEntity.index({ userId: 1, createdAt: -1 });
