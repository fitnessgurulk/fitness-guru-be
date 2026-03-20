import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateMealPlanDto, MealPlanItemDto } from './dto/create-meal-plan.dto';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { MealPlan, MealPlanDocument } from './entities/meal-plan.entity';
import { MealItem, MealItemDocument } from './entities/meal-item.entity';
import { MealItemUnit, MealPlanType, Role } from '../../lib/common/enum';
import { UpdateMealPlanDto } from './dto/update-meal-plan.dto';
import { PdfService } from '../../lib/services/pdf-service/pdf.service';
import { ExternalClientService } from '../external-client/external-client.service';
import { ExternalClientMealPlan, ExternalClientMealPlanDocument } from './entities/external-client-meal-plan.entity';
import { MealPlanItem } from './entities/meal-plan-item.entity';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class MealPlanService {
  private readonly logger = new Logger(MealPlanService.name);

  constructor(
    @InjectModel(MealPlan.name)
    private mealPlanModel: Model<MealPlanDocument>,
    @InjectModel(MealItem.name)
    private mealItemModel: Model<MealItemDocument>,
    @InjectModel(ExternalClientMealPlan.name)
    private externalClientMealPlanModel: Model<ExternalClientMealPlanDocument>,
    private readonly pdfService: PdfService,
    private readonly externalClientService: ExternalClientService,
    private readonly notificationService: NotificationService,
  ) {
  }

  async checkMealItems(mealPlanItems: MealPlanItemDto[]) {
    const promises = mealPlanItems.map(async (mealPlanItem) => {
      const mealItem = await this.mealItemModel.findOne({ _id: mealPlanItem.mealItemId });
      if (!mealItem) {
        throw new BadRequestException(`Meal items not found: ${mealPlanItem.mealItemId}`);
      }
    });
    await Promise.all(promises);
  }

  async create(clientId: string, createMealPlanDto: CreateMealPlanDto, trainerId?: string, trainerRole?: Role) {
    try {

      if (trainerRole && ![Role.Trainer, Role.FitnessGuru].includes(trainerRole)) {
        return Promise.reject(new ForbiddenException('Invalid Trainer Role!!!'));
      }

      if (!trainerId) {
        const mealPlan = await this.getMealPlanByClientIdAndType(clientId, MealPlanType.SelfCreated);
        if (mealPlan) {
          return Promise.reject(new BadRequestException('Self created meal plan is already available!!!'));
        }
      }
      if (trainerRole && trainerRole === Role.Trainer) {
        const mealPlan = await this.getMealPlanByClientIdAndType(clientId, MealPlanType.TrainerCreated, trainerId);
        if (mealPlan) {
          return Promise.reject(new BadRequestException('Trainer created meal plan is already available!!!'));
        }
      }
      if (trainerRole && trainerRole === Role.FitnessGuru) {
        const mealPlan = await this.getMealPlanByClientIdAndType(clientId, MealPlanType.FitnessGuruCreated);
        if (mealPlan) {
          return Promise.reject(new BadRequestException('Fitness guru created meal plan is already available!!!'));
        }
      }

      await Promise.all([
        this.checkMealItems(createMealPlanDto.breakfast),
        this.checkMealItems(createMealPlanDto.lunch),
        this.checkMealItems(createMealPlanDto.dinner),
        this.checkMealItems(createMealPlanDto.snack),
      ]);

      const newMealPlan = {
        clientId: new mongoose.Types.ObjectId(clientId),
        type: MealPlanType.SelfCreated,
        breakfast: createMealPlanDto.breakfast,
        lunch: createMealPlanDto.lunch,
        dinner: createMealPlanDto.dinner,
        snack: createMealPlanDto.snack,
      };

      if (trainerId) {
        newMealPlan['createdBy'] = trainerId;
      }

      if (trainerRole && trainerRole === Role.Trainer) {
        newMealPlan['type'] = MealPlanType.TrainerCreated;
      }
      if (trainerRole && trainerRole === Role.FitnessGuru) {
        newMealPlan['type'] = MealPlanType.FitnessGuruCreated;
      }

      const createdMealPlan = new this.mealPlanModel(newMealPlan);

      const saved = await createdMealPlan.save();

      if (trainerId) {
        try {
          await this.notificationService.sendNotificationToUser({
            userId: String(clientId).trim(),
            title: 'New Meal Plan Assigned',
            body: 'You have been assigned a new meal plan. Check it out!',
            data: {
              type: 'meal_plan_created',
              mealPlanId: saved._id?.toString() ?? '',
            },
          });
        } catch (err: any) {
          this.logger.warn(
            `Failed to send notification for meal plan creation: ${err?.message ?? err}`,
          );
        }
      }

      return saved;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async updateByTrainerForExternalClients(externalClientId: string, updateMealPlanDto: UpdateMealPlanDto, createdBy: string) {
    try {

      const client = await this.externalClientService.getExternalClientByIdAndTrainerId(externalClientId, createdBy);

      if (!client) {
        return Promise.reject(new NotFoundException('External client not found!'));
      }

      const mealPlan = await this.externalClientMealPlanModel.findOne({ externalClientId, createdBy }).exec();

      if (!mealPlan) {
        return Promise.reject(new ConflictException('Meal plan not found!!!'));
      }

      await Promise.all([
        this.checkMealItems(updateMealPlanDto.breakfast),
        this.checkMealItems(updateMealPlanDto.lunch),
        this.checkMealItems(updateMealPlanDto.dinner),
        this.checkMealItems(updateMealPlanDto.snack),
      ]);

      return await this.externalClientMealPlanModel
        .findOneAndUpdate(
          { externalClientId, createdBy },
          { $set: updateMealPlanDto, updatedAt: new Date() },
          { new: true },
        )
        .populate('breakfast.mealItemId')
        .populate('lunch.mealItemId')
        .populate('dinner.mealItemId')
        .populate('snack.mealItemId')
        .populate('externalClientId')
        .populate('createdBy')
        .exec();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async createByTrainerForExternalClients(externalClientId: string, createMealPlanDto: CreateMealPlanDto, createdBy: string) {
    try {

      const client = await this.externalClientService.getExternalClientByIdAndTrainerId(externalClientId, createdBy);

      if (!client) {
        return Promise.reject(new NotFoundException('External client not found!'));
      }

      const mealItem = await this.externalClientMealPlanModel.findOne({ externalClientId }).exec();

      if (mealItem) {
        return Promise.reject(new ConflictException('Meal plan is already available!!!'));
      }

      await Promise.all([
        this.checkMealItems(createMealPlanDto.breakfast),
        this.checkMealItems(createMealPlanDto.lunch),
        this.checkMealItems(createMealPlanDto.dinner),
        this.checkMealItems(createMealPlanDto.snack),
      ]);

      const newMealPlan = {
        externalClientId,
        breakfast: createMealPlanDto.breakfast,
        lunch: createMealPlanDto.lunch,
        dinner: createMealPlanDto.dinner,
        snack: createMealPlanDto.snack,
        createdBy,
      };

      const createdMealPlan = new this.externalClientMealPlanModel(newMealPlan);

      const savedMealPlan = await createdMealPlan.save();

      return await this.externalClientMealPlanModel
        .findById(savedMealPlan._id)
        .populate('breakfast.mealItemId')
        .populate('lunch.mealItemId')
        .populate('dinner.mealItemId')
        .populate('snack.mealItemId')
        .populate('externalClientId')
        .populate('createdBy')
        .exec();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getAllMealPlans(clientId: string) {
    try {
      return await this.mealPlanModel.find({ clientId })
        .populate('breakfast.mealItemId')
        .populate('lunch.mealItemId')
        .populate('dinner.mealItemId')
        .populate('snack.mealItemId')
        .exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getMealPlanByClientIdAndType(clientId: string, type: MealPlanType, trainerId?: string) {
    try {

      const query = {
        clientId,
        type,
      };

      if (trainerId) {
        query['createdBy'] = trainerId;
      }

      return await this.mealPlanModel.findOne(query).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getClientMealPlanByTrainer(clientId: string, trainerId: string, trainerRole: Role) {
    try {

      if (trainerRole && ![Role.Trainer, Role.FitnessGuru].includes(trainerRole)) {
        return Promise.reject(new ForbiddenException('Invalid Trainer Role!!!'));
      }

      const query = {
        clientId,
        createdBy: trainerId,
      };

      if (trainerRole === Role.Trainer) {
        query['type'] = MealPlanType.TrainerCreated;
      }
      if (trainerRole === Role.FitnessGuru) {
        query['type'] = MealPlanType.FitnessGuruCreated;
      }

      const mealPlan = await this.mealPlanModel.findOne(query)
        .populate('breakfast.mealItemId')
        .populate('lunch.mealItemId')
        .populate('dinner.mealItemId')
        .populate('snack.mealItemId')
        .exec();

      if (!mealPlan) {
        return Promise.reject(new BadRequestException('Meal plan not found!!!'));
      }

      return mealPlan;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getAllMealItems() {
    try {
      return await this.mealItemModel.find().exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getMealItemById(id: string) {
    try {
      return await this.mealItemModel.findOne({ _id: id }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async update(mealPlanId: string, updateMealPlanDto: UpdateMealPlanDto, clientId: string, type: MealPlanType, trainerId?: string) {
    try {

      const query = {
        _id: mealPlanId,
        clientId,
        type,
      };

      if (trainerId) {
        query['createdBy'] = trainerId;
      }

      const result = await this.mealPlanModel.findOneAndUpdate(
        query,
        {
          $set: updateMealPlanDto,
        },
        {
          new: true,
        },
      );

      if (!result) {
        return Promise.reject(new BadRequestException('Meal plan not found!!!'));
      }

      if (trainerId) {
        try {
          await this.notificationService.sendNotificationToUser({
            userId: String(clientId).trim(),
            title: 'Meal Plan Updated',
            body: 'Your meal plan has been updated by your trainer. Check it out!',
            data: {
              type: 'meal_plan_updated',
              mealPlanId,
            },
          });
        } catch (err: any) {
          this.logger.warn(
            `Failed to send notification for meal plan update: ${err?.message ?? err}`,
          );
        }
      }

      return result;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getMealPlanByTrainerIdAndMealPlanIdAndClientId(
    trainerId: string,
    trainerRole: Role,
    mealPlanId: string,
    clientId: string,
  ) {
    try {

      if (trainerRole && ![Role.Trainer, Role.FitnessGuru].includes(trainerRole)) {
        return Promise.reject(new ForbiddenException('Invalid Trainer Role!!!'));
      }

      const query = {
        _id: mealPlanId,
        clientId,
        createdBy: trainerId,
      };

      if (trainerRole === Role.Trainer) {
        query['type'] = MealPlanType.TrainerCreated;
      }
      if (trainerRole === Role.FitnessGuru) {
        query['type'] = MealPlanType.FitnessGuruCreated;
      }

      const mealPlan = await this.mealPlanModel.findOne(query).exec();

      if (!mealPlan) {
        return Promise.reject(new BadRequestException('Meal plan not found!!!'));
      }

      return mealPlan;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async convertMealPlanItemForMealPlanDownload(mealItem: MealPlanItem) {
    try {

      const mealItemData = await this.getMealItemById(mealItem.mealItemId);

      const dataItem = {
        name: mealItemData.name,
      };

      const amount = mealItemData.unitAmount * mealItem.count;

      if (mealItemData.unit === MealItemUnit.Gram) {
        dataItem['amount'] = `${amount}g`;
      } else {
        dataItem['amount'] = `${amount}`;
      }

      return dataItem;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async downloadClientMealPlan(
    trainerId: string,
    trainerRole: Role,
    mealPlanId: string,
    clientId: string,
  ) {
    try {

      const mealPlan = await this.getMealPlanByTrainerIdAndMealPlanIdAndClientId(trainerId, trainerRole, mealPlanId, clientId);

      const data = {
        type: mealPlan.type,
        breakfast: [],
        lunch: [],
        dinner: [],
        snack: [],
      };

      for (const mealItem of mealPlan.breakfast) {
        data.breakfast.push(await this.convertMealPlanItemForMealPlanDownload(mealItem));
      }
      for (const mealItem of mealPlan.lunch) {
        data.lunch.push(await this.convertMealPlanItemForMealPlanDownload(mealItem));
      }
      for (const mealItem of mealPlan.dinner) {
        data.dinner.push(await this.convertMealPlanItemForMealPlanDownload(mealItem));
      }
      for (const mealItem of mealPlan.snack) {
        data.snack.push(await this.convertMealPlanItemForMealPlanDownload(mealItem));
      }

      return await this.pdfService.generateClientMealPlanPdfAndUploadToS3(data);

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getByTrainerForExternalClient(externalClientId: string) {
    try {
      const client = await this.externalClientService.getExternalClient(externalClientId);

      if (!client) {
        return Promise.reject(new NotFoundException('External client not found!'));
      }

      const mealPlan = await this.externalClientMealPlanModel.findOne({ externalClientId })
        .populate('breakfast.mealItemId')
        .populate('lunch.mealItemId')
        .populate('dinner.mealItemId')
        .populate('snack.mealItemId')
        .populate('externalClientId')
        .populate('createdBy')
        .exec();

      if (!mealPlan) {
        return Promise.reject(new NotFoundException('Meal plan not found for the specified client!'));
      }

      return mealPlan;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

}
