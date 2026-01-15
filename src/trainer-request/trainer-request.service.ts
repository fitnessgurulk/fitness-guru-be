import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateTrainerRequestDto } from './dto/create-trainer-request.dto';
import { InjectModel } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';
import { Model } from 'mongoose';
import { BodyViewFileData, HomeEquipmentFileData, TrainerRequest, TrainerRequestDocument } from './entities/trainer-request.entity';
import { TrainerService } from '../trainer/trainer.service';
import { PdfService } from '../../lib/services/pdf-service/pdf.service';
import { Utils } from '../../lib/utils';
import { AWSS3Service } from 'lib/services/aws-s3-service/aws-s3-service';
import { Role, TrainerRequestStatus, TrainerRequestType } from 'lib/common/enum';
import { UpdateTrainerRequestDto } from './dto/update-trainer-guru-request.dto';

@Injectable()
export class TrainerRequestService {
  private readonly logger = new Logger(TrainerRequestService.name);

  constructor(
    @InjectModel(TrainerRequest.name)
    private trainerRequestModel: Model<TrainerRequestDocument>,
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
}
