import {
  Controller,
  Post,
  Body,
  SetMetadata,
  UseGuards,
  Req,
  Res,
  HttpStatus,
  Get,
  Param,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  Query,
  ValidationPipe,
  Put,
} from '@nestjs/common';
import { TrainerRequestService } from './trainer-request.service';
import { CreateTrainerRequestDto } from './dto/create-trainer-request.dto';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role, TrainerRequestStatus, TrainerRequestType } from '../../lib/common/enum';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { UserRequest } from '../../lib/requests/user.request';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import { TrainerRequest } from './entities/trainer-request.entity';
import { CreateFitnessGuruRequestDto } from './dto/create-fitness-guru-request.dto';
import { TrainerService } from '../trainer/trainer.service';
import { Response } from 'express';
import { ClientProfileDownloadResponse } from './responses/client-profile-download.response';
import { ClientProfileDownloadRequestDto } from './dto/client-profile-download.request.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { GetTrainerRequestsQueryParamDto } from './dto/get-trainer-requests-query-param.dto';
import { UpdateTrainerRequestDto } from './dto/update-trainer-guru-request.dto';
import { CreateWorkoutScheduleRequestDto } from './dto/create-workout-schedule-request.dto';
import { CreateMealScheduleRequestDto } from './dto/create-meal-schedule-request.dto';

@ApiTags('Trainer Request')
@ApiBearerAuth()
@Controller('trainer-request')
export class TrainerRequestController {
  constructor(
    private readonly trainerRequestService: TrainerRequestService,
    private readonly trainerService: TrainerService,
  ) {
  }

  @Post('/')
  @ApiResponse({ status: 201, type: TrainerRequest })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'homeEquipments', maxCount: 20 },
      { name: 'frontView', maxCount: 1 },
      { name: 'backView', maxCount: 1 },
      { name: 'sideView', maxCount: 1 },
      { name: 'lowerBodyView', maxCount: 1 },
    ])
  )
  async create(
    @Req() req: UserRequest,
    @Body() createTrainerRequestDto: CreateTrainerRequestDto,
    @UploadedFiles() files: {
      frontView: Express.Multer.File[];
      backView: Express.Multer.File[];
      sideView: Express.Multer.File[];
      lowerBodyView: Express.Multer.File[];
      homeEquipments?: Express.Multer.File[];
    },
    @Res() res: Response,
  ) {
    try {

      const requiredFiles = ['frontView', 'backView', 'sideView', 'lowerBodyView'];
      const missingFiles = requiredFiles.filter(file => !files[file]);

      if (missingFiles.length > 0) {
        throw new BadRequestException({
          message: `Missing required files: ${missingFiles.join(', ')}`,
          statusCode: HttpStatus.BAD_REQUEST,
        });
      }


      const clientId = req.user._id;
      const result = await this.trainerRequestService.create(
        clientId,
        createTrainerRequestDto,
        TrainerRequestType.Trainer,
        files.frontView,
        files.backView,
        files.sideView,
        files.lowerBodyView,
        files.homeEquipments,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Trainer request created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/fitness-guru')
  @ApiResponse({ status: 201, type: TrainerRequest })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'homeEquipments', maxCount: 20 },
      { name: 'frontView', maxCount: 1 },
      { name: 'backView', maxCount: 1 },
      { name: 'sideView', maxCount: 1 },
      { name: 'lowerBodyView', maxCount: 1 },
    ])
  )
  async createFitnessGuruRequest(
    @Req() req: UserRequest,
    @Body() createFitnessGuruRequestDto: CreateFitnessGuruRequestDto,
    @UploadedFiles() files: {
      frontView: Express.Multer.File[];
      backView: Express.Multer.File[];
      sideView: Express.Multer.File[];
      lowerBodyView: Express.Multer.File[];
      homeEquipments?: Express.Multer.File[];
    },
    @Res() res: Response,
  ) {
    try {

      const requiredFiles = ['frontView', 'backView', 'sideView', 'lowerBodyView'];
      const missingFiles = requiredFiles.filter(file => !files[file]);

      if (missingFiles.length > 0) {
        throw new BadRequestException({
          message: `Missing required files: ${missingFiles.join(', ')}`,
          statusCode: HttpStatus.BAD_REQUEST,
        });
      }

      const clientId = req.user._id;

      const fitnessGuruRequest = await this.trainerRequestService.getFitnessGuruRequestByClientId(clientId);

      if (fitnessGuruRequest) {
        throw new BadRequestException('Fitness guru request already exists.');
      }

      const fitnessGuru = await this.trainerService.getAssignableFitnessGuru();

      const createTrainerRequestDto: CreateTrainerRequestDto = {
        ...createFitnessGuruRequestDto,
        trainerId: fitnessGuru._id.toString(),
      };

      const result = await this.trainerRequestService.create(
        clientId,
        createTrainerRequestDto,
        TrainerRequestType.FitnessGuru,
        files.frontView,
        files.backView,
        files.sideView,
        files.lowerBodyView,
        files.homeEquipments,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Fitness guru request created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/download-client-profile')
  @ApiResponse({ status: 200, type: ClientProfileDownloadResponse })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async downloadClientProfile(
    @Req() req: UserRequest,
    @Body() createFitnessGuruRequestDto: ClientProfileDownloadRequestDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;

      const result = await this.trainerRequestService.downloadClientProfile(trainerId, createFitnessGuruRequestDto.requestId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Client profile download url created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put('/:requestId')
  @ApiResponse({ status: 200, type: TrainerRequest })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async updateTrainerRequest(
    @Param('requestId') requestId: string,
    @Body() updateTrainerRequestDto: UpdateTrainerRequestDto,
    @Req() req: UserRequest,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result = await this.trainerRequestService.update(
        requestId,
        trainerId,
        updateTrainerRequestDto
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer request updated successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/fitness-guru-request')
  @ApiResponse({ status: 200, type: TrainerRequest })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getFitnessGuruRequestByClientId(
    @Req() req: UserRequest,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;
      const result = await this.trainerRequestService.getFitnessGuruRequestByClientId(clientId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Fitness guru request retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/trainer-request/:trainerId')
  @ApiResponse({ status: 200, type: TrainerRequest })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getTrainerRequestByTrainerIdAndClientId(
    @Param('trainerId') trainerId: string,
    @Req() req: UserRequest,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;
      const result = await this.trainerRequestService.getTrainerRequestByTrainerIdAndClientId(trainerId, clientId);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer request retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/:requestId')
  @ApiResponse({ status: 200, type: TrainerRequest })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getRequestByTrainerIdAndRequestId(
    @Req() req: UserRequest,
    @Param('requestId') requestId: string,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result =
        await this.trainerRequestService.getRequestByTrainerIdAndRequestId(
          trainerId,
          requestId,
        );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer request retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/')
  @ApiResponse({ status: 200, type: [TrainerRequest] })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getRequestsByTrainerId(
    @Query(ValidationPipe) query: GetTrainerRequestsQueryParamDto,
    @Req() req: UserRequest,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result =
        await this.trainerRequestService.getRequestsByTrainerId(trainerId, query.status);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer requests retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/schedule-re-request/eligibility')
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getScheduleReRequestEligibility(
    @Req() req: UserRequest,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;
      const result = await this.trainerRequestService.getScheduleReRequestEligibility(clientId);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Schedule re-request eligibility retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/schedule-re-request/workout')
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'frontView', maxCount: 1 },
      { name: 'backView', maxCount: 1 },
      { name: 'sideView', maxCount: 1 },
      { name: 'lowerBodyView', maxCount: 1 },
    ]),
  )
  async createWorkoutScheduleReRequest(
    @Req() req: UserRequest,
    @Body() dto: CreateWorkoutScheduleRequestDto,
    @UploadedFiles() files: {
      frontView: Express.Multer.File[];
      backView: Express.Multer.File[];
      sideView: Express.Multer.File[];
      lowerBodyView: Express.Multer.File[];
    },
    @Res() res: Response,
  ) {
    try {
      const requiredFiles = ['frontView', 'backView', 'sideView', 'lowerBodyView'];
      const missingFiles = requiredFiles.filter(file => !files[file]);

      if (missingFiles.length > 0) {
        throw new BadRequestException({
          message: `Missing required files: ${missingFiles.join(', ')}`,
          statusCode: HttpStatus.BAD_REQUEST,
        });
      }

      const clientId = req.user._id;
      const result = await this.trainerRequestService.createWorkoutScheduleReRequest(
        clientId,
        dto.workoutDaysPerWeek,
        files.frontView,
        files.backView,
        files.sideView,
        files.lowerBodyView,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Workout schedule re-request created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/schedule-re-request/meal')
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async createMealScheduleReRequest(
    @Req() req: UserRequest,
    @Body() dto: CreateMealScheduleRequestDto,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;
      const result = await this.trainerRequestService.createMealScheduleReRequest(
        clientId,
        dto.goal,
        dto.age,
        dto.weight,
        dto.height,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Meal schedule re-request created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}

