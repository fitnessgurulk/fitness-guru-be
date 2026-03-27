import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { Messaging } from 'firebase-admin/messaging';

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
}

@Injectable()
export class FirebaseNotificationService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseNotificationService.name);
  private messaging: Messaging;
  // Android 8+ notification channels control whether notifications make a heads-up popup.
  // Make sure this matches the channel created in the mobile Android app.
  private readonly androidChannelId = 'fitness-guru-notifications';
  // Small icon shown in the Android system notification (FCM android.notification.icon).
  // In Android RN projects this is usually one of the mipmap launcher icons.
  private readonly androidSmallIcon = 'logo_white';

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    try {
      const firebaseConfig = this.configService.get<string>('FIREBASE_SERVICE_ACCOUNT');
      
      if (!firebaseConfig) {
        this.logger.warn('FIREBASE_SERVICE_ACCOUNT not found. Push notifications will be disabled.');
        return;
      }

      const serviceAccount = JSON.parse(firebaseConfig);

      if (!admin.apps.length) {
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
        this.logger.log('Firebase Admin initialized successfully');
      }

      this.messaging = admin.messaging();
    } catch (error) {
      this.logger.error('Failed to initialize Firebase Admin:', error);
      throw error;
    }
  }

  /**
   * Build FCM message — omit undefined fields (undefined imageUrl/data can cause unreliable delivery).
   */
  private buildNotificationPayload(payload: NotificationPayload): {
    title: string;
    body: string;
    imageUrl?: string;
  } {
    const n: { title: string; body: string; imageUrl?: string } = {
      title: payload.title,
      body: payload.body,
    };
    if (payload.imageUrl?.trim()) {
      n.imageUrl = payload.imageUrl.trim();
    }
    return n;
  }

  private logFcmError(context: string, deviceToken: string, error: unknown): void {
    const anyErr = error as {
      code?: string;
      message?: string;
      errorInfo?: { code?: string; message?: string };
    };
    const code = anyErr?.errorInfo?.code ?? anyErr?.code ?? 'unknown';
    const msg = anyErr?.errorInfo?.message ?? anyErr?.message ?? String(error);
    const tokenPreview = deviceToken?.length > 20 ? `${deviceToken.slice(0, 14)}…${deviceToken.slice(-8)}` : deviceToken;
    this.logger.warn(
      `${context} token=${tokenPreview} firebaseCode=${code} firebaseMessage=${msg}`,
    );
    this.logger.error(`${context} full error:`, error);
  }

  private normalizeBadgeCount(badge: number): number {
    if (!Number.isFinite(badge)) return 0;
    // iOS badge has practical limits; keep it reasonable.
    return Math.min(999, Math.max(0, Math.floor(badge)));
  }

  private buildApnsPayload(
    badge?: number,
    opts?: { silent?: boolean },
  ): { aps: Record<string, any> } {
    const silent = Boolean(opts?.silent);
    const aps: Record<string, any> = {};

    if (!silent) {
      aps.sound = 'default';
    }

    if (typeof badge === 'number') {
      aps.badge = this.normalizeBadgeCount(badge);
    }

    if (silent) {
      // Silent push so iOS updates the icon badge without showing an alert.
      aps['content-available'] = 1;
    }

    return { aps };
  }

  /**
   * Send notification to a single device
   */
  async sendToDevice(
    deviceToken: string,
    payload: NotificationPayload,
    badge?: number,
  ): Promise<string> {
    const token = typeof deviceToken === 'string' ? deviceToken.trim() : '';
    if (!token) {
      throw new Error('deviceToken is empty after trim');
    }

    try {
      if (!this.messaging) {
        throw new Error('Firebase Admin not initialized. Check FIREBASE_SERVICE_ACCOUNT configuration.');
      }

      // iOS background handlers (setBackgroundMessageHandler) are most reliable
      // when the FCM message includes a `data` payload.
      // If caller didn't pass data, we still add a tiny marker.
      const dataStrings = payload.data
        ? this.convertDataToString(payload.data)
        : { _inapp_push: '1' };
      const hasData = dataStrings && Object.keys(dataStrings).length > 0;

      const message: admin.messaging.Message = {
        token,
        notification: this.buildNotificationPayload(payload),
        ...(hasData ? { data: dataStrings } : {}),
        android: {
          priority: 'high' as const,
          notification: {
            channelId: this.androidChannelId,
            // Small icon shown in the Android system notification.
            // Must match a drawable/mipmap resource name without extension.
            icon: this.androidSmallIcon,
          },
        },
        apns: {
          headers: {
            'apns-priority': '10',
            // Ensures iOS treats this as an alert-type push.
            'apns-push-type': 'alert',
          },
          payload: this.buildApnsPayload(badge),
        },
      };

      const response = await this.messaging.send(message);
      this.logger.log(`Successfully sent message to device: ${token.slice(0, 18)}… messageId: ${response}`);
      return response;
    } catch (error) {
      this.logFcmError('sendToDevice', token, error);
      throw error;
    }
  }

  /**
   * Send notification to multiple devices
   */
  async sendToMultipleDevices(
    deviceTokens: string[],
    payload: NotificationPayload,
    badge?: number,
  ): Promise<admin.messaging.BatchResponse> {
    try {
      if (!this.messaging) {
        throw new Error('Firebase Admin not initialized. Check FIREBASE_SERVICE_ACCOUNT configuration.');
      }

      if (deviceTokens.length === 0) {
        this.logger.warn('No device tokens provided');
        return {
          successCount: 0,
          failureCount: 0,
          responses: [],
        };
      }

      const tokens = deviceTokens.map((t) => String(t).trim()).filter(Boolean);
      const dataStrings = payload.data
        ? this.convertDataToString(payload.data)
        : { _inapp_push: '1' };
      const hasData = dataStrings && Object.keys(dataStrings).length > 0;

      const message: admin.messaging.MulticastMessage = {
        tokens,
        notification: this.buildNotificationPayload(payload),
        ...(hasData ? { data: dataStrings } : {}),
        android: {
          priority: 'high' as const,
          notification: {
            channelId: this.androidChannelId,
            icon: this.androidSmallIcon,
          },
        },
        apns: {
          headers: {
            'apns-priority': '10',
            'apns-push-type': 'alert',
          },
          payload: this.buildApnsPayload(badge),
        },
      };

      const response = await this.messaging.sendEachForMulticast(message);
      this.logger.log(
        `Multicast: success=${response.successCount}, failed=${response.failureCount}, tokens=${tokens.length}`,
      );
      if (response.failureCount > 0) {
        response.responses.forEach((r, i) => {
          if (!r.success) {
            this.logFcmError(`sendEachForMulticast[${i}]`, tokens[i] ?? '', r.error ?? new Error('unknown'));
          }
        });
      }
      return response;
    } catch (error) {
      this.logger.error('Failed to send messages to multiple devices:', error);
      throw error;
    }
  }

  /**
   * Send notification to a topic
   */
  async sendToTopic(
    topic: string,
    payload: NotificationPayload,
    badge?: number,
  ): Promise<string> {
    try {
      if (!this.messaging) {
        throw new Error('Firebase Admin not initialized. Check FIREBASE_SERVICE_ACCOUNT configuration.');
      }

      const dataStrings = payload.data
        ? this.convertDataToString(payload.data)
        : { _inapp_push: '1' };
      const hasData = dataStrings && Object.keys(dataStrings).length > 0;

      const message: admin.messaging.Message = {
        topic,
        notification: this.buildNotificationPayload(payload),
        ...(hasData ? { data: dataStrings } : {}),
        android: {
          priority: 'high' as const,
          notification: {
            channelId: this.androidChannelId,
            icon: this.androidSmallIcon,
          },
        },
        apns: {
          headers: {
            'apns-priority': '10',
            'apns-push-type': 'alert',
          },
          payload: this.buildApnsPayload(badge),
        },
      };

      const response = await this.messaging.send(message);
      this.logger.log(`Successfully sent message to topic: ${topic}, messageId: ${response}`);
      return response;
    } catch (error) {
      this.logger.error(`Failed to send message to topic ${topic}:`, error);
      throw error;
    }
  }

  /**
   * Validate device token
   */
  async validateDeviceToken(deviceToken: string): Promise<boolean> {
    try {
      if (!this.messaging) {
        return false;
      }

      // Try to send a test message (dry run) to validate the token
      await this.messaging.send(
        {
          token: deviceToken,
          notification: {
            title: 'Test',
            body: 'Test',
          },
        },
        true, // dry run
      );
      return true;
    } catch (error) {
      this.logger.warn(`Invalid device token: ${deviceToken}`);
      return false;
    }
  }

  /**
   * Update iOS badge to a specific number without showing an alert.
   * (Silent APNS push with `content-available`.)
   */
  async setBadgeForMultipleDevices(
    deviceTokens: string[],
    badge: number,
  ): Promise<admin.messaging.BatchResponse> {
    try {
      if (!this.messaging) {
        throw new Error('Firebase Admin not initialized. Check FIREBASE_SERVICE_ACCOUNT configuration.');
      }

      const tokens = deviceTokens.map((t) => String(t).trim()).filter(Boolean);
      if (tokens.length === 0) {
        return {
          successCount: 0,
          failureCount: 0,
          responses: [],
        };
      }

      const message: admin.messaging.MulticastMessage = {
        tokens,
        // No `notification` field => no alert/banner; badge updates via APNS.
        apns: {
          headers: {
            // For silent badge updates triggered by `content-available`.
            'apns-priority': '5',
            'apns-push-type': 'background',
          },
          payload: this.buildApnsPayload(badge, { silent: true }),
        },
        android: {
          priority: 'high' as const,
        },
      };

      return await this.messaging.sendEachForMulticast(message);
    } catch (error) {
      this.logger.error('Failed to set badge for multiple devices:', error);
      throw error;
    }
  }

  /**
   * Convert data object to string format required by FCM
   */
  private convertDataToString(data: Record<string, string>): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(data)) {
      result[key] = String(value);
    }
    return result;
  }
}

