import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FirebaseNotificationService } from '../../lib/services/firebase-notification/firebase-notification.service';
import { ClientService } from '../client/client.service';
import { Role } from '../../lib/common/enum';
import { SendNotificationToUserDto } from './dto/send-notification-to-user.dto';
import {
  UserInAppNotification,
  UserInAppNotificationDocument,
} from './entities/user-in-app-notification.entity';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  /** Normalize Mongo user id so save + lookup always match (trim, string). */
  private normalizeUserId(userId: string): string {
    return String(userId ?? '').trim();
  }

  constructor(
    private readonly firebaseNotificationService: FirebaseNotificationService,
    private readonly clientService: ClientService,
    @InjectModel(UserInAppNotification.name)
    private readonly inAppNotificationModel: Model<UserInAppNotificationDocument>,
  ) {}

  async registerDeviceToken(userId: string, role: Role, deviceToken: string) {
    try {
      if (role !== Role.Client) throw new NotFoundException('Invalid role');
      return await this.clientService.registerDeviceToken(userId, deviceToken);
    } catch (error) {
      this.logger.error(`Failed to register device token for user ${userId}:`, error);
      throw error;
    }
  }

  async removeDeviceToken(userId: string, role: Role, deviceToken: string) {
    try {
      if (role !== Role.Client) throw new NotFoundException('Invalid role');
      return await this.clientService.removeDeviceToken(userId, deviceToken);
    } catch (error) {
      this.logger.error(`Failed to remove device token for user ${userId}:`, error);
      throw error;
    }
  }

  async sendNotificationToUser(sendNotificationToUserDto: SendNotificationToUserDto) {
    try {
      const { title, body, data, imageUrl } = sendNotificationToUserDto;
      const userId = this.normalizeUserId(sendNotificationToUserDto.userId);

      // Determine user role and get device tokens
      let deviceTokens: string[] = [];

      // Client-only: if the client lookup fails, we still save in-app notification.
      try {
        deviceTokens = await this.clientService.getDeviceTokens(userId);
      } catch {
        deviceTokens = [];
      }

      // Always persist for in-app notification tab (even if push fails or no tokens)
      await this.saveInAppNotification(userId, title, body, data, imageUrl);

      // Badge should reflect how many unread in-app notifications exist now.
      const unreadCount = await this.inAppNotificationModel.countDocuments({
        userId,
        read: false,
      });

      if (deviceTokens.length === 0) {
        this.logger.warn(`No device tokens found for user ${userId}; in-app entry saved only`);
        return {
          success: true,
          successCount: 0,
          failureCount: 0,
          totalTokens: 0,
          message: 'In-app notification saved; user has no registered device tokens',
          unreadCount,
        };
      }

      // Send notification to all device tokens
      const result = await this.firebaseNotificationService.sendToMultipleDevices(
        deviceTokens,
        {
          title,
          body,
          data,
          imageUrl,
        },
        unreadCount,
      );

      return {
        success: true,
        successCount: result.successCount,
        failureCount: result.failureCount,
        totalTokens: deviceTokens.length,
        unreadCount,
      };
    } catch (error) {
      this.logger.error('Failed to send notification to user:', error);
      throw error;
    }
  }

  private async saveInAppNotification(
    userId: string,
    title: string,
    body: string,
    data?: Record<string, string>,
    imageUrl?: string,
  ) {
    const uid = this.normalizeUserId(userId);
    try {
      const safeData: Record<string, string> = {};
      if (data) {
        for (const [k, v] of Object.entries(data)) {
          safeData[k] = v != null ? String(v) : '';
        }
      }
      const doc = await this.inAppNotificationModel.create({
        userId: uid,
        title,
        body,
        data: safeData,
        imageUrl,
        read: false,
      });
    } catch (e) {
      this.logger.error(`Failed to save in-app notification for user ${uid}:`, e);
      // Do not fail the main send flow
    }
  }

  async getInAppNotificationsForUser(userId: string, limit = 50) {
    const uid = this.normalizeUserId(userId);
    const docs = await this.inAppNotificationModel
      .find({ userId: uid })
      .sort({ createdAt: -1 })
      .limit(Math.min(Math.max(limit, 1), 100))
      .lean()
      .exec();

    return docs.map((d: any) => ({
      id: d._id.toString(),
      title: d.title,
      body: d.body,
      data: d.data ?? {},
      imageUrl: d.imageUrl,
      read: d.read,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));
  }

  async markAllInAppNotificationsRead(userId: string) {
    const uid = this.normalizeUserId(userId);
    const result = await this.inAppNotificationModel.updateMany(
      { userId: uid, read: false },
      { $set: { read: true } },
    );

    // Mongoose versions differ: prefer modifiedCount, fallback to nModified/matchedCount
    const updatedCount =
      (result as any).modifiedCount ??
      (result as any).nModified ??
      (result as any).matchedCount ??
      0;

    // Clear iOS system icon badge when user marks everything read.
    // (Ignore errors so the main API response still succeeds.)
    try {
      const deviceTokens = await this.clientService.getDeviceTokens(uid);
      await this.firebaseNotificationService.setBadgeForMultipleDevices(
        deviceTokens,
        0,
      );
    } catch (e) {
      this.logger.warn(
        `Failed to clear iOS badge for user ${uid} (non-fatal):`,
        e,
      );
    }

    return { updatedCount };
  }

  async deleteInAppNotification(userId: string, notificationId: string) {
    const uid = this.normalizeUserId(userId);
    const result = await this.inAppNotificationModel.deleteOne({
      userId: uid,
      _id: notificationId,
    });

    const deletedCount = (result as any).deletedCount ?? 0;
    return { deletedCount };
  }

  async sendNotificationToDevice(
    deviceToken: string,
    title: string,
    body: string,
    data?: Record<string, string>,
    imageUrl?: string,
    /** When set, also persist to this user's in-app feed (same as send-to-user tab). */
    forUserId?: string,
  ) {
    const token = typeof deviceToken === 'string' ? deviceToken.trim() : '';
    if (!token) {
      throw new Error('deviceToken is empty');
    }

    try {
      let targetUserId = forUserId ? this.normalizeUserId(forUserId) : undefined;

      // If not explicitly provided, try to resolve who owns this device token
      // (client-only). Admin does not send directly to trainer tokens.
      if (!targetUserId) {
        const clientId = await this.clientService.getClientIdByDeviceToken(token);
        targetUserId = clientId ?? undefined;
        if (targetUserId) {
          // Resolved owner silently (no verbose logging in production).
        } else {
          this.logger.warn(
            `Could not resolve owner for deviceToken (in-app save skipped). token=${token.slice(0, 18)}…`,
          );
        }
      }

      if (targetUserId) {
        await this.saveInAppNotification(targetUserId, title, body, data, imageUrl);
      }

      // Badge should reflect the updated unread in-app feed for the target user.
      const unreadCount = targetUserId
        ? await this.inAppNotificationModel.countDocuments({
            userId: this.normalizeUserId(targetUserId),
            read: false,
          })
        : undefined;

      const messageId = await this.firebaseNotificationService.sendToDevice(
        token,
        {
          title,
          body,
          data,
          imageUrl,
        },
        unreadCount,
      );

      return {
        success: true,
        messageId,
      };
    } catch (error) {
      this.logger.error('Failed to send notification to device:', error);
      throw error;
    }
  }

  async sendNotificationToMultipleDevices(
    deviceTokens: string[],
    title: string,
    body: string,
    data?: Record<string, string>,
    imageUrl?: string,
  ) {
    try {
      const result = await this.firebaseNotificationService.sendToMultipleDevices(deviceTokens, {
        title,
        body,
        data,
        imageUrl,
      });

      return {
        success: true,
        successCount: result.successCount,
        failureCount: result.failureCount,
        totalTokens: deviceTokens.length,
      };
    } catch (error) {
      this.logger.error('Failed to send notification to multiple devices:', error);
      throw error;
    }
  }

  async sendNotificationToTopic(topic: string, title: string, body: string, data?: Record<string, string>, imageUrl?: string) {
    try {
      // For topic pushes we don't have per-user unread counts (no per-user in-app persistence here),
      // so we use a simple badge bump.
      const messageId = await this.firebaseNotificationService.sendToTopic(
        topic,
        {
          title,
          body,
          data,
          imageUrl,
        },
        1,
      );

      return {
        success: true,
        messageId,
      };
    } catch (error) {
      this.logger.error('Failed to send notification to topic:', error);
      throw error;
    }
  }

  async getUsersWithDeviceTokens(role?: Role) {
    try {
      const users: any[] = [];

      // Client-only: return all clients regardless of the `role` filter param.
      const clients = await this.clientService.getAllClients();
      clients.forEach((client: any) => {
        users.push({
          id: client._id,
          firstName: client.firstName,
          lastName: client.lastName,
          email: client.email,
          role: Role.Client,
          deviceTokens: client.deviceTokens || [],
          deviceTokenCount: (client.deviceTokens || []).length,
        });
      });

      return users;
    } catch (error) {
      this.logger.error('Failed to get users with device tokens:', error);
      throw error;
    }
  }
}

