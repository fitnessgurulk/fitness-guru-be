import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Client, ClientDocument } from './entities/client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { Role, SubscriptionStatus } from '../../lib/common/enum';
import { JwtUtilityService } from '../../lib/services/jwt/jwt-utility.service';
import { LoginClientDto } from './dto/login-client.dto';
import { AddPersonalAndFitnessInfoDto } from './dto/add-personal-and-fitness-info.dto';
import { Utils } from '../../lib/utils';
import { AWSS3Service } from '../../lib/services/aws-s3-service/aws-s3-service';
import { ClientSubscriptionService } from '../client-subscription/client-subscription.service';

@Injectable()
export class ClientService {
  private readonly logger = new Logger(ClientService.name);

  constructor(
    @InjectModel(Client.name) private clientModel: Model<ClientDocument>,
    private readonly jwtUtilityService: JwtUtilityService,
    private readonly utils: Utils,
    private readonly awsS3Service: AWSS3Service,
    private readonly clientSubscriptionService: ClientSubscriptionService,
  ) {
  }

  async create(
    createClientDto: CreateClientDto,
  ): Promise<any> {
    try {
      const password = await this.utils.hash(createClientDto.password);

      const createdClient = new this.clientModel({
        ...createClientDto,
        password,
        role: Role.Client,
      });

      const client = await createdClient.save();

      const clientId = client._id.toString();

      const tokenData = {
        userId: clientId,
        email: client.email,
        role: client.role,
      };

      const { accessToken, refreshToken } = await this.jwtUtilityService.getTokens(tokenData);

      await this.updateRefreshToken(clientId, refreshToken);

      const clientJson = client.toJSON();

      delete clientJson.password;

      return { client: clientJson, accessToken, refreshToken };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async updateRefreshToken(clientId: string, refreshToken: string) {
    try {
      const hashedRefreshToken = await this.utils.hash(refreshToken);

      await this.clientModel.findOneAndUpdate(
        {
          _id: clientId,
        },
        {
          refreshToken: hashedRefreshToken,
        });

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async login(loginClientDto: LoginClientDto) {
    try {
      const client = await this.clientModel.findOne({
        email: loginClientDto.email,
      });

      if (!client) {
        return Promise.reject(new NotFoundException('Client not found'));
      }

      const isValidPassword = await this.utils.hashCheck(
        loginClientDto.password,
        client.password,
      );

      if (!isValidPassword) {
        return Promise.reject(
          new UnauthorizedException('Invalid password, please try again.'),
        );
      }

      const tokenData = {
        userId: client._id,
        email: client.email,
        role: client.role,
      };

      const { accessToken, refreshToken } = await this.jwtUtilityService.getTokens(tokenData);

      const clientJson = client.toJSON();

      delete clientJson.password;

      const subscription = await this.clientSubscriptionService.getClientSubscriptionByClientIdAndStatus(
        client._id.toString(),
        SubscriptionStatus.Active,
      );

      return { client: clientJson, accessToken, refreshToken, subscription };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getClientById(clientId: string) {
    try {
      const client = await this.clientModel
        .findOne({
          _id: clientId,
        })
        .exec();

      if (!client) {
        return Promise.reject(new NotFoundException('Client not found'));
      }

      const clientJson = client.toJSON();

      delete clientJson.password;

      return clientJson;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async addPersonalAndFitnessInfo(
    clientId: string,
    addPersonalAndFitnessInfoDto: AddPersonalAndFitnessInfoDto,
  ) {
    try {

      const client = await this.getClientById(clientId);

      const bmr = await this.utils.getBMRValue(
        client.gender,
        addPersonalAndFitnessInfoDto.personalInfo.weight,
        addPersonalAndFitnessInfoDto.personalInfo.height,
        addPersonalAndFitnessInfoDto.personalInfo.age,
        addPersonalAndFitnessInfoDto.personalInfo.unit,
      );

      const dci = await this.utils.getDCIValue(addPersonalAndFitnessInfoDto.fitnessInfo.activityLevel, bmr);

      const calculatedMetrics = {
        bmr,
        dci,
      };

      const updatedClient = await this.clientModel
        .findOneAndUpdate(
          {
            _id: clientId,
          },
          {
            $set: {
              ...addPersonalAndFitnessInfoDto,
              calculatedMetrics,
            },
          },
          {
            new: true,
          },
        )
        .exec();

      const clientJson = updatedClient.toJSON();

      delete clientJson.password;

      return clientJson;
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async uploadProfileImage(
    clientId: string,
    file: Express.Multer.File,
  ) {
    try {

      if (!file) {
        return Promise.reject(new BadRequestException('Please upload an image!'));
      }

      const fileExtension = file.originalname.split('.').pop();
      const profileImageFileKey = `client-profile-images/${clientId}.${fileExtension}`;
      const profileImageFileUrl = await this.awsS3Service.uploadFileWithSignedUrl(file.buffer, profileImageFileKey, file.mimetype);

      const updatedClient = await this.clientModel
        .findOneAndUpdate(
          {
            _id: clientId,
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

      const clientJson = updatedClient.toJSON();

      delete clientJson.password;

      return clientJson;

    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getAllClients() {
    try {
      const clients = await this.clientModel.find().exec();
      return clients.map((client) => {
        const clientJson = client.toJSON();
        delete clientJson.password;
        return clientJson;
      });
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async registerDeviceToken(clientId: string, deviceToken: string) {
    try {
      const client = await this.clientModel.findById(clientId);
      if (!client) {
        return Promise.reject(new NotFoundException('Client not found'));
      }

      // Add token if it doesn't exist
      if (!client.deviceTokens || !client.deviceTokens.includes(deviceToken)) {
        await this.clientModel.findByIdAndUpdate(clientId, {
          $addToSet: { deviceTokens: deviceToken },
        });
      }

      return { success: true };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async removeDeviceToken(clientId: string, deviceToken: string) {
    try {
      await this.clientModel.findByIdAndUpdate(clientId, {
        $pull: { deviceTokens: deviceToken },
      });
      return { success: true };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getDeviceTokens(clientId: string): Promise<string[]> {
    try {
      const client = await this.clientModel.findById(clientId);
      if (!client) {
        return Promise.reject(new NotFoundException('Client not found'));
      }
      return client.deviceTokens || [];
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getClientIdByDeviceToken(deviceToken: string): Promise<string | null> {
    const token = String(deviceToken ?? '').trim();
    if (!token) return null;

    try {
      const client = await this.clientModel
        .findOne({ deviceTokens: token })
        .select({ _id: 1 })
        .lean()
        .exec();

      return client?._id ? String(client._id).trim() : null;
    } catch (e) {
      this.logger.error(`getClientIdByDeviceToken failed for token`, e);
      return null;
    }
  }
}
