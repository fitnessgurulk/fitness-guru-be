import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Req,
  Res,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { Role } from '../../lib/common/enum';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { UserRequest } from '../../lib/requests/user.request';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import { TrainerPlanTemplateService } from './trainer-plan-template.service';
import { CreateWorkoutPlanTemplateDto } from './dto/create-workout-plan-template.dto';
import { CreateMealPlanTemplateDto } from './dto/create-meal-plan-template.dto';

@ApiTags('Trainer plan templates')
@ApiBearerAuth()
@Controller('trainer-plan-templates')
export class TrainerPlanTemplateController {
  constructor(
    private readonly trainerPlanTemplateService: TrainerPlanTemplateService,
  ) {}

  @Get('workouts')
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async listWorkouts(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const data = await this.trainerPlanTemplateService.listWorkoutTemplates(
        req.user._id,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        data,
        'Workout templates retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('workouts')
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async createWorkout(
    @Req() req: UserRequest,
    @Body() dto: CreateWorkoutPlanTemplateDto,
    @Res() res: Response,
  ) {
    try {
      const data = await this.trainerPlanTemplateService.createWorkoutTemplate(
        req.user._id,
        dto,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        data,
        'Workout template saved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Delete('workouts/:id')
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async deleteWorkout(
    @Req() req: UserRequest,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    try {
      const data = await this.trainerPlanTemplateService.deleteWorkoutTemplate(
        req.user._id,
        id,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        data,
        'Workout template deleted successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('meals')
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async listMeals(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const data = await this.trainerPlanTemplateService.listMealTemplates(
        req.user._id,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        data,
        'Meal templates retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('meals')
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async createMeal(
    @Req() req: UserRequest,
    @Body() dto: CreateMealPlanTemplateDto,
    @Res() res: Response,
  ) {
    try {
      const data = await this.trainerPlanTemplateService.createMealTemplate(
        req.user._id,
        dto,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        data,
        'Meal plan template saved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Delete('meals/:id')
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async deleteMeal(
    @Req() req: UserRequest,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    try {
      const data = await this.trainerPlanTemplateService.deleteMealTemplate(
        req.user._id,
        id,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        data,
        'Meal template deleted successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
