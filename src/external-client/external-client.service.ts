import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { AddExternalClientRequestDto } from './dto/add-external-client-request.dto';
import { InjectModel } from '@nestjs/mongoose';
import { ExternalClient, ExternalClientDocument } from './entities/external-client.entity';
import mongoose, { Model } from 'mongoose';
import { AWSS3Service } from '../../lib/services/aws-s3-service/aws-s3-service';
import { Utils } from '../../lib/utils';
import { UpdateExternalClientRequestDto } from './dto/update-external-client-request.dto';

@Injectable()
export class ExternalClientService {

  private readonly logger = new Logger(ExternalClientService.name);

  constructor(
    @InjectModel(ExternalClient.name)
    private externalClientModel: Model<ExternalClientDocument>,
    private readonly awsS3Service: AWSS3Service,
    private readonly utils: Utils,
  ) {
  }

  async create(trainerId: string, addExternalClientRequestDto: AddExternalClientRequestDto, photo: Express.Multer.File) {
    try {

      const { gender, personalInfo, activityLevel } = addExternalClientRequestDto;

      if (!photo) {
        return Promise.reject(new BadRequestException('Please upload client profile photo!'));
      }

      const timestamp = new Date().getTime();
      const profilePhotoKey = `external-clients/${trainerId}/${timestamp}-${photo.originalname}`;
      const profilePhotoUrl = await this.awsS3Service.uploadFileWithSignedUrl(photo.buffer, profilePhotoKey, photo.mimetype);

      const bmr = await this.utils.getBMRValue(
        gender,
        personalInfo.weight,
        personalInfo.height,
        personalInfo.age,
        personalInfo.unit,
      );

      const dci = await this.utils.getDCIValue(activityLevel, bmr);


      const newExternalClient = {
        trainerId: new mongoose.Types.ObjectId(trainerId),
        ...addExternalClientRequestDto,
        calculatedMetrics: {
          bmr,
          dci,
        },
        profilePhotoKey,
        profilePhotoUrl,
      };

      const createdExternalClient = new this.externalClientModel(newExternalClient);

      return await createdExternalClient.save();

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getExternalClients(trainerId: string) {
    try {
      return await this.externalClientModel.find({ trainerId }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getExternalClient(clientId: string) {
    try {
      return await this.externalClientModel.findOne({ _id: clientId }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getExternalClientByIdAndTrainerId(clientId: string, trainerId: string) {
    try {
      return await this.externalClientModel.findOne({ _id: clientId, trainerId }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }


  async updateExternalClientByTrainer(
    externalClientId: string,
    trainerId: string,
    updateExternalClientRequestDto: UpdateExternalClientRequestDto,
    photo: Express.Multer.File,
  ) {
    try {

      const client = await this.externalClientModel.findOne(
        { _id: externalClientId, trainerId },
      );

      if (!client) {
        return Promise.reject(new BadRequestException('External client not found!!!'));
      }

      const { gender, personalInfo, activityLevel } = updateExternalClientRequestDto;

      const updateData = updateExternalClientRequestDto;

      if (photo) {
        const timestamp = new Date().getTime();
        const profilePhotoKey = `external-clients/${trainerId}/${timestamp}-${photo.originalname}`;
        const profilePhotoUrl = await this.awsS3Service.uploadFileWithSignedUrl(photo.buffer, profilePhotoKey, photo.mimetype);
        updateData['profilePhotoKey'] = profilePhotoKey;
        updateData['profilePhotoUrl'] = profilePhotoUrl;
      }

      const bmr = await this.utils.getBMRValue(
        gender,
        personalInfo.weight,
        personalInfo.height,
        personalInfo.age,
        personalInfo.unit,
      );

      const dci = await this.utils.getDCIValue(activityLevel, bmr);

      return await this.externalClientModel.findOneAndUpdate(
        { _id: externalClientId, trainerId },
        {
          $set: {
            ...updateData,
            calculatedMetrics: {
              bmr,
              dci,
            },
          },
          updatedAt: new Date(),
        },
        { new: true },
      );
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
