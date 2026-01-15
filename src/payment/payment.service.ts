import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as md5 from 'crypto-js/md5';
import { Role, SubscriptionStatus } from 'lib/common/enum';
import { ClientSubscriptionService } from '../client-subscription/client-subscription.service';
import { TrainerSubscriptionService } from '../trainer-subscription/trainer-subscription.service';
import { TrainerSubscriptionPlanService } from '../trainer-subscription-plan/trainer-subscription-plan.service';
import { ClientSubscriptionPlanService } from '../client-subscription-plan/client-subscription-plan.service';
import { Logger } from '@nestjs/common';

@Injectable()
export class PaymentService {

  private readonly logger = new Logger(PaymentService.name);

  constructor(private readonly configService: ConfigService,
    private readonly trainerSubscriptionService: TrainerSubscriptionService,
    private readonly clientSubscriptionService: ClientSubscriptionService,
    private readonly trainerSubscriptionPlanService: TrainerSubscriptionPlanService,
    private readonly clientSubscriptionPlanService: ClientSubscriptionPlanService,
  ) {}

  async generateHash(userId: string, role: Role) {
    try {

      if (role === Role.Client) {
        this.logger.log('Payhere integration is not available for clients');
        throw new BadRequestException('Payhere integration is not available for clients');
      }

      const activeSubscription = await this.trainerSubscriptionService.getTrainerSubscriptionByTrainerIdAndStatus(userId, SubscriptionStatus.Active);
      if (activeSubscription) {
        throw new BadRequestException('This trainer already has an active subscription');
      }

      const subscription = await this.trainerSubscriptionService.getTrainerSubscriptionByTrainerIdAndStatus(userId, SubscriptionStatus.PaymentPending);
      if (!subscription) {
        throw new BadRequestException('This trainer has no payment pending subscription');
      }

      const subscriptionPlan = await this.trainerSubscriptionPlanService.getTrainerSubscriptionPlanById(subscription.trainerSubscriptionPlanId);
      if (!subscriptionPlan) {
        throw new BadRequestException('Trainer subscription plan not found');
      }

      const merchantSecret = this.configService.get('MERCHANT_SECRET');
      const merchantId = this.configService.get('MERCHANT_ID');
      const orderId = subscription._id.toString();
      const amount = subscriptionPlan.price.toString();
      const currency = 'LKR';

      const amountFormated = parseFloat(amount).toLocaleString('en-us', { minimumFractionDigits: 2 }).replaceAll(',', '').toString();

      this.logger.log(`Order ID: ${orderId}`);
      this.logger.log(`Amount: ${amount}`);
      this.logger.log(`Amount formatted: ${amountFormated}`);

      const hashedSecret = md5(merchantSecret).toString().toUpperCase();

      this.logger.log(`Hashed secret: ${hashedSecret}`);

      const hash = md5(merchantId + orderId + amountFormated + currency + hashedSecret).toString().toUpperCase();

      return hash;

    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  async verifyPayment(body: any) {
    try {

      const subscription = await this.trainerSubscriptionService.getTrainerSubscriptionById(body.order_id);

      if (!subscription) {
        throw new BadRequestException('Trainer subscription not found');
      }

      const subscriptionPlan = await this.trainerSubscriptionPlanService.getTrainerSubscriptionPlanById(subscription.trainerSubscriptionPlanId);

      if (!subscriptionPlan) {
        throw new BadRequestException('Trainer subscription plan not found');
      }

      const merchantSecret = this.configService.get('MERCHANT_SECRET');
      const merchantId = this.configService.get('MERCHANT_ID');
      const orderId = subscription._id.toString();
      const amount = subscriptionPlan.price.toString();
      const currency = 'LKR';
      const statusCode = '2';

      const hashedSecret = md5(merchantSecret).toString().toUpperCase();

      const amountFormated = parseFloat(amount).toLocaleString('en-us', { minimumFractionDigits: 2 }).replaceAll(',', '');

      const md5sig = md5(
        merchantId +
        orderId +
        amountFormated +
        currency +
        statusCode +
        hashedSecret
      ).toString().toUpperCase();

      if (md5sig === body.md5sig && statusCode == "2") {
        this.logger.log(`Payment successful for order: ${orderId}`);

        if (subscription.status === SubscriptionStatus.PaymentPending) {

          const today = new Date();
          const expiresAt = new Date(today.setMonth(today.getMonth() + 1));

          const updatedSubscription = {
            status: SubscriptionStatus.Active,
            activatedAt: new Date(),
            expiresAt,
          };

          await this.trainerSubscriptionService.updateTrainerSubscription(orderId, updatedSubscription);

          this.logger.log(`Subscription payment success status updated for order: ${orderId}`);

        } else {
          this.logger.error(`Payment verification failed for order: ${orderId}. Subscription is not in payment pending status.`);
          throw new BadRequestException('Payment verification failed. Subscription is not in payment pending status.');
        }

      } else {
        this.logger.error(`Payment verification failed for order: ${orderId}`);

        const updatedSubscription = {
          status: SubscriptionStatus.PaymentFailed,
        };

        await this.trainerSubscriptionService.updateTrainerSubscription(orderId, updatedSubscription);

        this.logger.error(`Subscription payment failed status updated for order: ${orderId}`);

        throw new BadRequestException('Payment verification failed');
      }

    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }
}
