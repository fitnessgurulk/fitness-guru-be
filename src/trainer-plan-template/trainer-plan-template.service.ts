import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import mongoose from 'mongoose';
import {
  WorkoutPlanTemplate,
  WorkoutPlanTemplateDocument,
} from './entities/workout-plan-template.entity';
import {
  MealPlanTemplate,
  MealPlanTemplateDocument,
} from './entities/meal-plan-template.entity';
import { CreateWorkoutPlanTemplateDto } from './dto/create-workout-plan-template.dto';
import { CreateMealPlanTemplateDto } from './dto/create-meal-plan-template.dto';

const MAX_TEMPLATES = 40;

@Injectable()
export class TrainerPlanTemplateService {
  private readonly logger = new Logger(TrainerPlanTemplateService.name);

  constructor(
    @InjectModel(WorkoutPlanTemplate.name)
    private workoutPlanTemplateModel: Model<WorkoutPlanTemplateDocument>,
    @InjectModel(MealPlanTemplate.name)
    private mealPlanTemplateModel: Model<MealPlanTemplateDocument>,
  ) {}

  private mapWorkout(doc: WorkoutPlanTemplateDocument) {
    const createdAt = doc.get('createdAt');
    return {
      id: doc._id.toString(),
      name: doc.name,
      createdAt:
        createdAt instanceof Date ? createdAt.getTime() : Date.now(),
      days: doc.days,
    };
  }

  private mapMeal(doc: MealPlanTemplateDocument) {
    const createdAt = doc.get('createdAt');
    return {
      id: doc._id.toString(),
      name: doc.name,
      createdAt:
        createdAt instanceof Date ? createdAt.getTime() : Date.now(),
      mealDetails: doc.mealDetails,
    };
  }

  async listWorkoutTemplates(trainerId: string) {
    try {
      const docs = await this.workoutPlanTemplateModel
        .find({ trainerId })
        .sort({ createdAt: -1 })
        .limit(MAX_TEMPLATES)
        .exec();
      return docs.map((d) => this.mapWorkout(d));
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async createWorkoutTemplate(
    trainerId: string,
    dto: CreateWorkoutPlanTemplateDto,
  ) {
    try {
      const tid = new mongoose.Types.ObjectId(trainerId);
      const count = await this.workoutPlanTemplateModel.countDocuments({
        trainerId: tid,
      });
      if (count >= MAX_TEMPLATES) {
        const oldest = await this.workoutPlanTemplateModel
          .findOne({ trainerId: tid })
          .sort({ createdAt: 1 })
          .exec();
        if (oldest) {
          await oldest.deleteOne();
        }
      }
      await this.workoutPlanTemplateModel.deleteMany({
        trainerId: tid,
        name: dto.name.trim(),
      });
      const created = await new this.workoutPlanTemplateModel({
        trainerId: tid,
        name: dto.name.trim(),
        days: dto.days,
      }).save();
      return this.mapWorkout(created);
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async deleteWorkoutTemplate(trainerId: string, templateId: string) {
    try {
      if (!mongoose.Types.ObjectId.isValid(templateId)) {
        return Promise.reject(new BadRequestException('Invalid template id'));
      }
      const tid = new mongoose.Types.ObjectId(trainerId);
      const result = await this.workoutPlanTemplateModel.deleteOne({
        _id: templateId,
        trainerId: tid,
      });
      if (!result.deletedCount) {
        return Promise.reject(new NotFoundException('Template not found'));
      }
      return { ok: true };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async listMealTemplates(trainerId: string) {
    try {
      const docs = await this.mealPlanTemplateModel
        .find({ trainerId })
        .sort({ createdAt: -1 })
        .limit(MAX_TEMPLATES)
        .exec();
      return docs.map((d) => this.mapMeal(d));
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async createMealTemplate(
    trainerId: string,
    dto: CreateMealPlanTemplateDto,
  ) {
    try {
      const tid = new mongoose.Types.ObjectId(trainerId);
      const count = await this.mealPlanTemplateModel.countDocuments({
        trainerId: tid,
      });
      if (count >= MAX_TEMPLATES) {
        const oldest = await this.mealPlanTemplateModel
          .findOne({ trainerId: tid })
          .sort({ createdAt: 1 })
          .exec();
        if (oldest) {
          await oldest.deleteOne();
        }
      }
      await this.mealPlanTemplateModel.deleteMany({
        trainerId: tid,
        name: dto.name.trim(),
      });
      const created = await new this.mealPlanTemplateModel({
        trainerId: tid,
        name: dto.name.trim(),
        mealDetails: dto.mealDetails,
      }).save();
      return this.mapMeal(created);
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async deleteMealTemplate(trainerId: string, templateId: string) {
    try {
      if (!mongoose.Types.ObjectId.isValid(templateId)) {
        return Promise.reject(new BadRequestException('Invalid template id'));
      }
      const tid = new mongoose.Types.ObjectId(trainerId);
      const result = await this.mealPlanTemplateModel.deleteOne({
        _id: templateId,
        trainerId: tid,
      });
      if (!result.deletedCount) {
        return Promise.reject(new NotFoundException('Template not found'));
      }
      return { ok: true };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
