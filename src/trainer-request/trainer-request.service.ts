import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateTrainerRequestDto } from './dto/create-trainer-request.dto';
import { InjectModel } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';
import { Model } from 'mongoose';
import { BodyViewFileData, HomeEquipmentFileData, TrainerRequest, TrainerRequestDocument } from './entities/trainer-request.entity';
import { ScheduleReRequest, ScheduleReRequestDocument } from './entities/schedule-re-request.entity';
import { TrainerService } from '../trainer/trainer.service';
import { PdfService } from '../../lib/services/pdf-service/pdf.service';
import { Utils } from '../../lib/utils';
import { AWSS3Service } from 'lib/services/aws-s3-service/aws-s3-service';
import { Goal, MealPlanType, Role, ScheduleRequestType, TrainerRequestStatus, TrainerRequestType, WorkoutType } from 'lib/common/enum';
import { UpdateTrainerRequestDto } from './dto/update-trainer-guru-request.dto';
import { MealPlan, MealPlanDocument } from '../meal-plan/entities/meal-plan.entity';
import { Workout, WorkoutDocument } from '../workout/entities/workout.entity';

@Injectable()
export class TrainerRequestService {
  private readonly logger = new Logger(TrainerRequestService.name);

  constructor(
    @InjectModel(TrainerRequest.name)
    private trainerRequestModel: Model<TrainerRequestDocument>,
    @InjectModel(ScheduleReRequest.name)
    private scheduleReRequestModel: Model<ScheduleReRequestDocument>,
    @InjectModel(MealPlan.name)
    private mealPlanModel: Model<MealPlanDocument>,
    @InjectModel(Workout.name)
    private workoutModel: Model<WorkoutDocument>,
    private readonly trainerService: TrainerService,
    private readonly pdfService: PdfService,
    private readonly utils: Utils,
    private readonly awsS3Service: AWSS3Service,
  ) {
  }

  async create(
    clientId: string,
    createTrainerRequestDto: CreateTrainerRequestDto,
    type: TrainerRequestType,
    frontView: Express.Multer.File[],
    backView: Express.Multer.File[],
    sideView: Express.Multer.File[],
    lowerBodyView: Express.Multer.File[],
    homeEquipments?: Express.Multer.File[],
  ) {
    try {

      const bmr = await this.utils.getBMRValue(
        createTrainerRequestDto.gender,
        createTrainerRequestDto.weight,
        createTrainerRequestDto.height,
        createTrainerRequestDto.age,
        createTrainerRequestDto.unit,
      );

      const dci = await this.utils.getDCIValue(createTrainerRequestDto.activityLevel, bmr);

      const calculatedMetrics = {
        bmr,
        dci,
      };

      const uploadFile = async (file: Express.Multer.File) => {
        const timestamp = new Date().getTime();
        const fileKey: string = `trainer-requests/${clientId}/${createTrainerRequestDto.trainerId}/${timestamp}-${file.originalname}`;
        const fileUrl: string = await this.awsS3Service.uploadFileWithSignedUrl(
          file.buffer,
          fileKey,
          file.mimetype
        );
        return { fileKey, fileUrl };
      };

      const homeEquipmentFileData: HomeEquipmentFileData[] = homeEquipments
        ? await Promise.all(homeEquipments.map(async file => {
          const { fileKey, fileUrl } = await uploadFile(file);
          return {
            homeEquipmentFileKey: fileKey,
            homeEquipmentFileUrl: fileUrl
          };
        }))
        : [];

      const [
        { fileKey: frontViewFileKey, fileUrl: frontViewFileUrl },
        { fileKey: backViewFileKey, fileUrl: backViewFileUrl },
        { fileKey: sideViewFileKey, fileUrl: sideViewFileUrl },
        { fileKey: lowerBodyViewFileKey, fileUrl: lowerBodyViewFileUrl }
      ] = await Promise.all([
        uploadFile(frontView[0]),
        uploadFile(backView[0]),
        uploadFile(sideView[0]),
        uploadFile(lowerBodyView[0])
      ]);

      const bodyViewFileData: BodyViewFileData = {
        frontViewFileKey,
        frontViewFileUrl,
        backViewFileKey,
        backViewFileUrl,
        sideViewFileKey,
        sideViewFileUrl,
        lowerBodyViewFileKey,
        lowerBodyViewFileUrl
      };

      const createdTrainerRequest = new this.trainerRequestModel({
        ...createTrainerRequestDto,
        clientId: new mongoose.Types.ObjectId(clientId),
        type,
        calculatedMetrics,
        homeEquipmentFileData,
        bodyViewFileData,
        status: TrainerRequestStatus.Pending,
      });

      const trainerRequest = await createdTrainerRequest.save();

      await this.trainerService.addClientId(
        createTrainerRequestDto.trainerId,
        clientId,
      );

      return trainerRequest;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async downloadClientProfile(
    trainerId: string,
    requestId: string,
  ) {
    try {

      const trainerRequest = await this.getRequestByTrainerIdAndRequestId(trainerId, requestId);

      return await this.pdfService.generateClientProfilePdfAndUploadToS3(trainerRequest);

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getRequestsByTrainerId(trainerId: string, status?: TrainerRequestStatus) {
    try {

      const query: any = { trainerId };

      if (status) {
        query.status = status;
      }

      return await this.trainerRequestModel
        .find(query)
        .populate({ path: 'clientId', select: 'profileImageFileUrl' })
        .exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getRequestByTrainerIdAndRequestId(
    trainerId: string,
    requestId: string,
  ) {
    try {
      return await this.trainerRequestModel
        .findOne({
          _id: requestId,
          trainerId,
        })
        .populate({ path: 'clientId', select: 'profileImageFileUrl' })
        .exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async update(
    requestId: string,
    trainerId: string,
    updateTrainerRequestDto: UpdateTrainerRequestDto,
  ) {
    try {
      const updatedRequest = await this.trainerRequestModel.findOneAndUpdate(
        { _id: requestId, trainerId },
        { ...updateTrainerRequestDto },
        { new: true }
      );
      if (!updatedRequest) {
        throw new NotFoundException('Trainer request not found');
      }
      return updatedRequest;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getFitnessGuruRequestByClientId(clientId: string) {
    try {
      return await this.trainerRequestModel
        .findOne({
          clientId,
          type: TrainerRequestType.FitnessGuru,
          trainerId: { $in: await this.trainerService.getTrainersByRole(Role.FitnessGuru) }
        })
        .exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getTrainerRequestByTrainerIdAndClientId(trainerId: string, clientId: string) {
    try {
      return await this.trainerRequestModel.findOne({ trainerId, clientId, type: TrainerRequestType.Trainer }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  private async hasExistingFitnessGuruPlans(clientId: string) {
    const [mealPlan, workoutPlan] = await Promise.all([
      this.mealPlanModel
        .findOne({ clientId, type: MealPlanType.FitnessGuruCreated })
        .sort({ updatedAt: -1 })
        .exec(),
      this.workoutModel
        .findOne({ clientId, type: WorkoutType.FitnessGuruCreated })
        .sort({ updatedAt: -1 })
        .exec(),
    ]);

    return {
      hasMealPlan: Boolean(mealPlan),
      hasWorkoutPlan: Boolean(workoutPlan),
    };
  }

  async getScheduleReRequestEligibility(clientId: string) {
    try {
      const { hasMealPlan, hasWorkoutPlan } = await this.hasExistingFitnessGuruPlans(clientId);

      if (!hasMealPlan || !hasWorkoutPlan) {
        return {
          canRequest: false,
          remainingDays: null,
          message: 'Meal plan and workout plan from Fitness Guru are required.',
        };
      }

      const latestRequest = await this.scheduleReRequestModel
        .findOne({ clientId })
        .sort({ createdAt: -1 })
        .exec();

      if (!latestRequest) {
        return {
          canRequest: true,
          remainingDays: 0,
          nextRequestAt: null,
        };
      }

      const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
      const nextRequestAt = new Date(latestRequest.createdAt.getTime() + THIRTY_DAYS_MS);
      const remainingMs = nextRequestAt.getTime() - Date.now();
      const remainingDays = remainingMs > 0 ? Math.ceil(remainingMs / (24 * 60 * 60 * 1000)) : 0;

      return {
        canRequest: remainingDays <= 0,
        remainingDays,
        nextRequestAt,
      };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  private async getFitnessGuruTrainerId(clientId: string) {
    const fitnessGuruRequest = await this.trainerRequestModel
      .findOne({
        clientId,
        type: TrainerRequestType.FitnessGuru,
      })
      .sort({ createdAt: -1 })
      .exec();

    if (!fitnessGuruRequest?.trainerId) {
      throw new NotFoundException('Fitness guru assignment not found.');
    }

    return fitnessGuruRequest.trainerId.toString();
  }

  private async uploadBodyViewFilesForReRequest(
    clientId: string,
    trainerId: string,
    frontView: Express.Multer.File[],
    backView: Express.Multer.File[],
    sideView: Express.Multer.File[],
    lowerBodyView: Express.Multer.File[],
  ): Promise<BodyViewFileData> {
    const uploadFile = async (file: Express.Multer.File) => {
      const timestamp = new Date().getTime();
      const fileKey: string = `schedule-re-requests/${clientId}/${trainerId}/${timestamp}-${file.originalname}`;
      const fileUrl: string = await this.awsS3Service.uploadFileWithSignedUrl(
        file.buffer,
        fileKey,
        file.mimetype,
      );
      return { fileKey, fileUrl };
    };

    const [
      { fileKey: frontViewFileKey, fileUrl: frontViewFileUrl },
      { fileKey: backViewFileKey, fileUrl: backViewFileUrl },
      { fileKey: sideViewFileKey, fileUrl: sideViewFileUrl },
      { fileKey: lowerBodyViewFileKey, fileUrl: lowerBodyViewFileUrl },
    ] = await Promise.all([
      uploadFile(frontView[0]),
      uploadFile(backView[0]),
      uploadFile(sideView[0]),
      uploadFile(lowerBodyView[0]),
    ]);

    return {
      frontViewFileKey,
      frontViewFileUrl,
      backViewFileKey,
      backViewFileUrl,
      sideViewFileKey,
      sideViewFileUrl,
      lowerBodyViewFileKey,
      lowerBodyViewFileUrl,
    };
  }

  async createWorkoutScheduleReRequest(
    clientId: string,
    workoutDaysPerWeek: number,
    frontView: Express.Multer.File[],
    backView: Express.Multer.File[],
    sideView: Express.Multer.File[],
    lowerBodyView: Express.Multer.File[],
  ) {
    try {
      const eligibility = await this.getScheduleReRequestEligibility(clientId);
      if (!eligibility.canRequest) {
        throw new BadRequestException(
          eligibility.remainingDays
            ? `You can request new schedules in ${eligibility.remainingDays} days`
            : 'You are not eligible to request new schedules yet.',
        );
      }

      const trainerId = await this.getFitnessGuruTrainerId(clientId);
      const bodyViewFileData = await this.uploadBodyViewFilesForReRequest(
        clientId,
        trainerId,
        frontView,
        backView,
        sideView,
        lowerBodyView,
      );

      const createdRequest = new this.scheduleReRequestModel({
        clientId: new mongoose.Types.ObjectId(clientId),
        trainerId: new mongoose.Types.ObjectId(trainerId),
        requestType: ScheduleRequestType.Workout,
        workoutDaysPerWeek,
        bodyViewFileData,
        status: TrainerRequestStatus.Pending,
      });

      return await createdRequest.save();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async createMealScheduleReRequest(
    clientId: string,
    goal: Goal,
    age: number,
    weight: number,
    height: number,
  ) {
    try {
      const eligibility = await this.getScheduleReRequestEligibility(clientId);
      if (!eligibility.canRequest) {
        throw new BadRequestException(
          eligibility.remainingDays
            ? `You can request new schedules in ${eligibility.remainingDays} days`
            : 'You are not eligible to request new schedules yet.',
        );
      }

      const trainerId = await this.getFitnessGuruTrainerId(clientId);
      const createdRequest = new this.scheduleReRequestModel({
        clientId: new mongoose.Types.ObjectId(clientId),
        trainerId: new mongoose.Types.ObjectId(trainerId),
        requestType: ScheduleRequestType.Meal,
        goal,
        age,
        weight,
        height,
        status: TrainerRequestStatus.Pending,
      });

      return await createdRequest.save();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
