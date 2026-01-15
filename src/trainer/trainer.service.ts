import { BadRequestException, Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Trainer, TrainerDocument } from './entities/trainer.entity';
import { CreateTrainerDto } from './dto/create-trainer.dto';
import { Role, SubscriptionStatus } from '../../lib/common/enum';
import { JwtUtilityService } from '../../lib/services/jwt/jwt-utility.service';
import { LoginTrainerDto } from './dto/login-trainer.dto';
import { AddCareerDetailsDto } from './dto/add-career-details.dto';
import { Utils } from '../../lib/utils';
import { AWSS3Service } from '../../lib/services/aws-s3-service/aws-s3-service';
import { UpdateTrainerDto } from './dto/update-trainer.dto';
import { TrainerSubscriptionService } from '../trainer-subscription/trainer-subscription.service';

@Injectable()
export class TrainerService {
  private readonly logger = new Logger(TrainerService.name);

  constructor(
    @InjectModel(Trainer.name) private trainerModel: Model<TrainerDocument>,
    private readonly jwtUtilityService: JwtUtilityService,
    private readonly utils: Utils,
    private readonly awsS3Service: AWSS3Service,
    private readonly trainerSubscriptionService: TrainerSubscriptionService,
  ) {
  }

  async create(
    createTrainerDto: CreateTrainerDto,
  ): Promise<any> {
    try {
      const password = await this.utils.hash(createTrainerDto.password);

      const createdTrainer = new this.trainerModel({
        ...createTrainerDto,
        password,
        role: Role.Trainer,
      });

      const trainer = await createdTrainer.save();

      const trainerId = trainer._id.toString();

      const tokenData = {
        userId: trainerId,
        email: trainer.email,
        role: trainer.role,
      };

      const { accessToken, refreshToken } = await this.jwtUtilityService.getTokens(tokenData);

      await this.updateRefreshToken(trainerId, refreshToken);

      const trainerJson = trainer.toJSON();

      delete trainerJson.password;

      return { trainer: trainerJson, accessToken, refreshToken };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async updateRefreshToken(trainerId: string, refreshToken: string) {
    try {
      const hashedRefreshToken = await this.utils.hash(refreshToken);

      await this.trainerModel.findOneAndUpdate(
        {
          _id: trainerId,
        },
        {
          refreshToken: hashedRefreshToken,
        });

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async login(loginTrainerDto: LoginTrainerDto) {
    try {
      const trainer = await this.trainerModel.findOne({
        email: loginTrainerDto.email,
      });

      if (!trainer) {
        return Promise.reject(new NotFoundException('Trainer not found'));
      }

      const isValidPassword = await this.utils.hashCheck(
        loginTrainerDto.password,
        trainer.password,
      );

      if (!isValidPassword) {
        return Promise.reject(
          new UnauthorizedException('Invalid password, please try again.'),
        );
      }

      const tokenData = {
        userId: trainer._id,
        email: trainer.email,
        role: trainer.role,
      };

      const { accessToken, refreshToken } = await this.jwtUtilityService.getTokens(tokenData);

      const trainerJson = trainer.toJSON();

      delete trainerJson.password;

      const subscription = await this.trainerSubscriptionService.getTrainerSubscriptionByTrainerIdAndStatus(
        trainer._id.toString(),
        SubscriptionStatus.Active,
      );

      return { trainer: trainerJson, accessToken, refreshToken, subscription };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getTrainerById(trainerId: string) {
    try {
      const trainer = await this.trainerModel
        .findOne({
          _id: trainerId,
        })
        .exec();

      if (!trainer) {
        return Promise.reject(new NotFoundException('Trainer not found'));
      }

      const trainerJson = trainer.toJSON();

      delete trainerJson.password;

      return trainerJson;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getAllTrainers() {
    try {
      const trainers = await this.trainerModel.find().exec();

      return trainers.map((trainer) => {
        const trainerJson = trainer.toJSON();
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...rest } = trainerJson;
        return rest;
      });
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async addCareerDetails(
    trainerId: string,
    addCareerDetailsDto: AddCareerDetailsDto,
    file?: Express.Multer.File,
  ) {
    try {

      const updatedData = addCareerDetailsDto;

      if (file) {
        const timestamp = new Date().getTime();
        const certificationFileKey = `trainer-certifications/${trainerId}/${timestamp}-${file.originalname}`;
        const certificationFileUrl = await this.awsS3Service.uploadFileWithSignedUrl(file.buffer, certificationFileKey, file.mimetype);
        updatedData['certificationFileKey'] = certificationFileKey;
        updatedData['certificationFileUrl'] = certificationFileUrl;
      }

      const updatedTrainer = await this.trainerModel
        .findOneAndUpdate(
          {
            _id: trainerId,
          },
          {
            $set: updatedData,
            $currentDate: { updatedAt: true },
          },
          {
            new: true,
          },
        )
        .exec();

      const trainerJson = updatedTrainer.toJSON();

      delete trainerJson.password;

      return trainerJson;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async updateTrainer(
    trainerId: string,
    updateTrainerDto: UpdateTrainerDto,
    trainerCertification: Express.Multer.File,
  ) {
    try {

      const updatedData = {
        ...updateTrainerDto,
      };

      if (trainerCertification) {
        const timestamp = new Date().getTime();
        const certificationFileKey = `trainer-certifications/${trainerId}/${timestamp}-${trainerCertification.originalname}`;
        const certificationFileUrl = await this.awsS3Service.uploadFileWithSignedUrl(trainerCertification.buffer, certificationFileKey, trainerCertification.mimetype);
        updatedData['certificationFileKey'] = certificationFileKey;
        updatedData['certificationFileUrl'] = certificationFileUrl;
      }

      const updatedTrainer = await this.trainerModel
        .findOneAndUpdate(
          {
            _id: trainerId,
          },
          {
            $set: updatedData,
          },
          {
            new: true,
          },
        )
        .exec();

      const trainerJson = updatedTrainer.toJSON();

      delete trainerJson.password;

      return trainerJson;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async uploadPortfolios(
    trainerId: string,
    files: Express.Multer.File[],
  ) {
    try {

      if (!files || files.length < 1) {
        return Promise.reject(new BadRequestException('Please upload at least one portfolio file!'));
      }

      const uploadPromises = files.map(async (file) => {

        const timestamp = new Date().getTime();
        const portfolioFileKey = `trainer-portfolios/${trainerId}/${timestamp}-${file.originalname}`;
        const portfolioFileUrl = await this.awsS3Service.uploadFileWithSignedUrl(file.buffer, portfolioFileKey, file.mimetype);

        return { portfolioFileKey, portfolioFileUrl };
      });

      const portfolioFileData = await Promise.all(uploadPromises);


      const updatedTrainer = await this.trainerModel
        .findOneAndUpdate(
          {
            _id: trainerId,
          },
          {
            $set: {
              portfolioFileData,
            },
            $currentDate: { updatedAt: true },
          },
          {
            new: true,
          },
        )
        .exec();

      const trainerJson = updatedTrainer.toJSON();

      delete trainerJson.password;

      return trainerJson;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async deletePortfolioFile(trainerId: string, portfolioFileKey: string) {
    try {
      const trainer = await this.trainerModel.findById(trainerId).exec();

      if (!trainer || !trainer.portfolioFileData || trainer.portfolioFileData.length === 0) {
        return Promise.reject(new NotFoundException('No portfolios found for this trainer!'));
      }

      const portfolioIndex = trainer.portfolioFileData.findIndex(
        (portfolio) => portfolio.portfolioFileKey === portfolioFileKey,
      );

      if (portfolioIndex === -1) {
        return Promise.reject(new NotFoundException('Portfolio file not found!'));
      }

      await this.awsS3Service.deleteFile(portfolioFileKey);

      trainer.portfolioFileData.splice(portfolioIndex, 1);

      const updatedTrainer = await this.trainerModel
        .findOneAndUpdate(
          { _id: trainerId },
          {
            $set: { portfolioFileData: trainer.portfolioFileData },
          },
          { new: true },
        )
        .exec();

      const trainerJson = updatedTrainer.toJSON();
      delete trainerJson.password;

      return trainerJson;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async uploadProfileImage(
    trainerId: string,
    file: Express.Multer.File,
  ) {
    try {

      if (!file) {
        return Promise.reject(new BadRequestException('Please upload an image!'));
      }

      const fileExtension = file.originalname.split('.').pop();
      const profileImageFileKey = `trainer-profile-images/${trainerId}.${fileExtension}`;
      const profileImageFileUrl = await this.awsS3Service.uploadFileWithSignedUrl(file.buffer, profileImageFileKey, file.mimetype);

      const updatedTrainer = await this.trainerModel
        .findOneAndUpdate(
          {
            _id: trainerId,
          },
          {
            $set: {
              profileImageFileKey,
              profileImageFileUrl,
            },
            $currentDate: { updatedAt: true },
          },
          {
            new: true,
          },
        )
        .exec();

      const trainerJson = updatedTrainer.toJSON();

      delete trainerJson.password;

      return trainerJson;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getAssignableFitnessGuru() {
    try {
      const fitnessGuru = await this.trainerModel
        .findOne({ role: Role.FitnessGuru })
        .exec();

      if (!fitnessGuru) {
        return Promise.reject(new NotFoundException('Fitness guru not found!'));
      }

      const fitnessGuruJson = fitnessGuru.toJSON();
      const { password, ...rest } = fitnessGuruJson;
      return rest;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async addClientId(trainerId: string, clientId: string) {
    try {
      return await this.trainerModel
        .findOneAndUpdate(
          {
            _id: trainerId,
          },
          { $addToSet: { clientIds: clientId } },
          { new: true },
        )
        .exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getTrainersByRole(role: Role) {
    try {
      return await this.trainerModel.find({ role }).exec();
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }
}
