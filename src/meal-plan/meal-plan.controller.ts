import { Body, Controller, Get, HttpStatus, Param, Post, Put, Req, Res, SetMetadata, UseGuards } from '@nestjs/common';
import { MealPlanService } from './meal-plan.service';
import { CreateMealPlanDto } from './dto/create-meal-plan.dto';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MealPlanType, Role } from '../../lib/common/enum';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { UserRequest } from '../../lib/requests/user.request';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import { MealPlan } from './entities/meal-plan.entity';
import { MealItem } from './entities/meal-item.entity';
import { Response } from 'express';
import { CreateMealPlanByTrainerDto } from './dto/create-meal-plan-by-trainer.dto';
import { UpdateMealPlanDto } from './dto/update-meal-plan.dto';
import { UpdateMealPlanByTrainerDto } from './dto/update-meal-plan-by-trainer.dto';
import { ClientMealPlanDownloadRequestDto } from './dto/client-meal-plan-download.request.dto';
import { ClientMealPlanDownloadResponse } from './responses/client-meal-plan-download.response.dto';
import { ExternalClientMealPlan } from './entities/external-client-meal-plan.entity';

@ApiTags('Meal Plan')
@ApiBearerAuth()
@Controller('meal-plan')
export class MealPlanController {
  constructor(private readonly mealService: MealPlanService) {
  }

  @Post('/')
  @ApiResponse({ status: 201, type: MealPlan })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async create(
    @Req() req: UserRequest,
    @Body() createMealPlanDto: CreateMealPlanDto,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;
      const result = await this.mealService.create(clientId, createMealPlanDto);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Meal plan created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/by-trainer')
  @ApiResponse({ status: 201, type: MealPlan })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async createByTrainer(
    @Req() req: UserRequest,
    @Body() createMealPlanByTrainerDto: CreateMealPlanByTrainerDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const trainerRole = req.user.role;
      const { clientId, ...createMealPlanDto } = createMealPlanByTrainerDto;
      const result = await this.mealService.create(clientId, createMealPlanDto, trainerId, trainerRole);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Meal plan created by trainer successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/by-trainer-for-external-clients')
  @ApiResponse({ status: 201, type: MealPlan })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async createByTrainerForExternalClients(
    @Req() req: UserRequest,
    @Body() createMealPlanByTrainerDto: CreateMealPlanByTrainerDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const { clientId, ...createMealPlanDto } = createMealPlanByTrainerDto;
      const result = await this.mealService.createByTrainerForExternalClients(clientId, createMealPlanDto, trainerId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Meal plan created by trainer successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put('/by-trainer-for-external-clients/:externalClientId')
  @ApiResponse({ status: HttpStatus.OK, type: MealPlan })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async updateByTrainerForExternalClients(
    @Req() req: UserRequest,
    @Body() updateMealPlanDto: UpdateMealPlanDto,
    @Res() res: Response,
    @Param('externalClientId') externalClientId: string,
  ) {
    try {
      const trainerId = req.user._id;

      const result = await this.mealService.updateByTrainerForExternalClients(
        externalClientId,
        updateMealPlanDto,
        trainerId,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Meal plan updated by trainer successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put('/by-trainer/:mealPlanId')
  @ApiResponse({ status: 200, type: MealPlan })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async updateByTrainer(
    @Param('mealPlanId') mealPlanId: string,
    @Req() req: UserRequest,
    @Body() updateMealPlanByTrainerDto: UpdateMealPlanByTrainerDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const trainerRole = req.user.role;

      const { clientId, ...updateMealPlanDto } = updateMealPlanByTrainerDto;

      let type = MealPlanType.TrainerCreated;

      if (trainerRole && trainerRole === Role.FitnessGuru) {
        type = MealPlanType.FitnessGuruCreated;
      }

      const result = await this.mealService.update(mealPlanId, updateMealPlanDto, clientId, type, trainerId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Meal plan updated by trainer successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put('/:mealPlanId')
  @ApiResponse({ status: 200, type: MealPlan })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async update(
    @Param('mealPlanId') mealPlanId: string,
    @Req() req: UserRequest,
    @Body() updateMealPlantDto: UpdateMealPlanDto,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;
      const result = await this.mealService.update(mealPlanId, updateMealPlantDto, clientId, MealPlanType.SelfCreated);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Meal plan updated successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/')
  @ApiResponse({ status: 200, type: [MealPlan] })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getAllMealPlans(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const clientId = req.user._id;
      const result = await this.mealService.getAllMealPlans(clientId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Meal plans retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/meal-items')
  @ApiResponse({ status: 200, type: [MealItem] })
  @SetMetadata('roles', [Role.Client, Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getAllMealItems(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const result = await this.mealService.getAllMealItems();

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Meal items retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/by-trainer/:clientId')
  @ApiResponse({ status: 200, type: MealPlan })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getClientMealPlanByTrainer(
    @Req() req: UserRequest,
    @Param('clientId') clientId: string,
    @Res() res: Response) {
    try {
      const trainerId = req.user._id;
      const trainerRole = req.user.role;
      const result = await this.mealService.getClientMealPlanByTrainer(clientId, trainerId, trainerRole);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Client meal plan retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/by-trainer-for-external-clients/:externalClientId')
  @ApiResponse({ status: 200, type: ExternalClientMealPlan })
  async getByExternalClient(
    @Param('externalClientId') externalClientId: string,
    @Res() res: Response,
  ) {
    try {
      const result = await this.mealService.getByTrainerForExternalClient(externalClientId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Meal plan retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/download-client-meal-plan')
  @ApiResponse({ status: 200, type: ClientMealPlanDownloadResponse })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async downloadClientMealPlan(
    @Req() req: UserRequest,
    @Body() clientMealPlanDownloadRequestDto: ClientMealPlanDownloadRequestDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const trainerRole = req.user.role;

      const result = await this.mealService.downloadClientMealPlan(trainerId, trainerRole, clientMealPlanDownloadRequestDto.mealPlanId, clientMealPlanDownloadRequestDto.clientId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Client meal plan download url created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
