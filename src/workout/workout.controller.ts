import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Req,
  Res,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { WorkoutService } from './workout.service';
import { CreateWorkoutDto } from './dto/create-workout.dto';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role, WorkoutType } from '../../lib/common/enum';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { UserRequest } from '../../lib/requests/user.request';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import { Workout } from './entities/workout.entity';
import { Exercise } from './entities/exercise.entity';
import { DefaultWorkout } from './entities/default-workout.entity';
import { Response } from 'express';
import { CreateWorkoutByTrainerDto } from './dto/create-workout-by-trainer.dto';
import { UpdateWorkoutDto } from './dto/update-workout.dto';
import { UpdateWorkoutByTrainerDto } from './dto/update-workout-by-trainer.dto';
import { ClientWorkoutDownloadResponse } from './responses/client-workout-download.response.dto';
import { ClientWorkoutDownloadRequestDto } from './dto/client-workout-download.request.dto';
import { ExternalClientWorkout } from './entities/external-client-workout.entity';
import { CreateWorkoutBaseDto } from './dto/create-workout-base.dto';

@ApiTags('Workout')
@ApiBearerAuth()
@Controller('workout')
export class WorkoutController {
  constructor(private readonly workoutService: WorkoutService) {
  }

  @Post('/')
  @ApiResponse({ status: 201, type: Workout })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async create(
    @Req() req: UserRequest,
    @Body() createWorkoutDto: CreateWorkoutDto,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;
      const { type, ...createWorkoutBaseDto } = createWorkoutDto;

      if (type && ![WorkoutType.SelfCreated, WorkoutType.Default].includes(type)) {
        return Promise.reject(new BadRequestException('Invalid Workout Type!!!'));
      }

      const result = await this.workoutService.create(
        clientId,
        createWorkoutBaseDto,
        type,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Workout created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/by-trainer')
  @ApiResponse({ status: 201, type: Workout })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async createByTrainer(
    @Req() req: UserRequest,
    @Body() createWorkoutByTrainerDto: CreateWorkoutByTrainerDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const trainerRole = req.user.role;

      const { clientId, ...createWorkoutBaseDto } = createWorkoutByTrainerDto;

      let type = WorkoutType.TrainerCreated;

      if (trainerRole && trainerRole === Role.FitnessGuru) {
        type = WorkoutType.FitnessGuruCreated;
      }

      const result = await this.workoutService.create(
        clientId,
        createWorkoutBaseDto,
        type,
        trainerId,
        trainerRole,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Workout created by trainer successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/by-trainer-for-external-clients')
  @ApiResponse({ status: 201, type: Workout })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async createByTrainerForExternalClients(
    @Req() req: UserRequest,
    @Body() createWorkoutByTrainerDto: CreateWorkoutByTrainerDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;

      const { clientId, ...createWorkoutBaseDto } = createWorkoutByTrainerDto;

      const result = await this.workoutService.createByTrainerForExternalClients(
        clientId,
        createWorkoutBaseDto,
        trainerId,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Workout created by trainer successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put('/by-trainer-for-external-clients/:externalClientId')
  @ApiResponse({ status: HttpStatus.OK, type: Workout })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async updateByTrainerForExternalClients(
    @Req() req: UserRequest,
    @Body() updateDto: CreateWorkoutBaseDto,
    @Res() res: Response,
    @Param('externalClientId') externalClientId: string,
  ) {
    try {
      const trainerId = req.user._id;

      const result = await this.workoutService.updateByTrainerForExternalClients(
        externalClientId,
        updateDto,
        trainerId,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Workout updated by trainer successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put('/by-trainer/:workoutId')
  @ApiResponse({ status: 200, type: Workout })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async updateByTrainer(
    @Param('workoutId') workoutId: string,
    @Req() req: UserRequest,
    @Body() updateWorkoutByTrainerDto: UpdateWorkoutByTrainerDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const trainerRole = req.user.role;

      const { clientId, ...updateWorkoutDto } = updateWorkoutByTrainerDto;

      let type = WorkoutType.TrainerCreated;

      if (trainerRole && trainerRole === Role.FitnessGuru) {
        type = WorkoutType.FitnessGuruCreated;
      }

      const result = await this.workoutService.update(workoutId, updateWorkoutDto, clientId, trainerId, type);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Workout updated by trainer successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put('/:workoutId')
  @ApiResponse({ status: 200, type: Workout })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async update(
    @Param('workoutId') workoutId: string,
    @Req() req: UserRequest,
    @Body() updateWorkoutDto: UpdateWorkoutDto,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;
      const result = await this.workoutService.update(workoutId, updateWorkoutDto, clientId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Workout updated successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/')
  @ApiResponse({ status: 200, type: [Workout] })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getAllWorkouts(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const clientId = req.user._id;
      const result = await this.workoutService.getAllWorkouts(clientId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Workouts retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/by-trainer/:clientId')
  @ApiResponse({ status: 200, type: Workout })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getClientWorkoutByTrainer(
    @Req() req: UserRequest,
    @Param('clientId') clientId: string,
    @Res() res: Response) {
    try {
      const trainerId = req.user._id;
      const trainerRole = req.user.role;
      const result = await this.workoutService.getClientWorkoutByTrainer(clientId, trainerId, trainerRole);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Client workout retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/by-trainer-for-external-clients/:externalClientId')
  @ApiResponse({ status: 200, type: ExternalClientWorkout })
  async getByExternalClient(
    @Param('externalClientId') externalClientId: string,
    @Res() res: Response,
  ) {
    try {
      const result = await this.workoutService.getByTrainerForExternalClient(externalClientId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Workout retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }


  @Get('/exercises')
  @ApiResponse({ status: 200, type: [Exercise] })
  @SetMetadata('roles', [Role.Client, Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getAllExercises(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const result = await this.workoutService.getAllExercises();

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Exercises retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/default-workouts')
  @ApiResponse({ status: 200, type: [DefaultWorkout] })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getAllDefaultWorkouts(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const result = await this.workoutService.getAllDefaultWorkouts();

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Default workouts retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/download-client-workout')
  @ApiResponse({ status: 200, type: ClientWorkoutDownloadResponse })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async downloadClientWorkout(
    @Req() req: UserRequest,
    @Body() clientWorkoutDownloadRequestDto: ClientWorkoutDownloadRequestDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const trainerRole = req.user.role;

      const result = await this.workoutService.downloadClientWorkout(trainerId, trainerRole, clientWorkoutDownloadRequestDto.workoutId, clientWorkoutDownloadRequestDto.clientId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Client workout download url created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
