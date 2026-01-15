import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Req,
  Res,
  SetMetadata,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { TrainerPackageService } from './trainer-package.service';
import { CreateTrainerPackageDto } from './dto/create-trainer-package.dto';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../../lib/common/enum';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { UserRequest } from '../../lib/requests/user.request';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import { TrainerPackage } from './entities/trainer-package.entity';
import { Response } from 'express';

@ApiTags('Trainer Package')
@ApiBearerAuth()
@Controller('trainer-package')
export class TrainerPackageController {
  constructor(private readonly trainerPackageService: TrainerPackageService) {
  }

  @Post('/')
  @ApiResponse({ status: 201, type: TrainerPackage })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async create(
    @Req() req: UserRequest,
    @Body() createTrainerPackageDto: CreateTrainerPackageDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result = await this.trainerPackageService.create(
        trainerId,
        createTrainerPackageDto,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Trainer package created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/:trainerId')
  @ApiResponse({ status: 200, type: [TrainerPackage] })
  @SetMetadata('roles', [Role.Trainer, Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getPackagesByTrainerId(
    @Req() req: UserRequest,
    @Param('trainerId') trainerId: string,
    @Res() res: Response,
  ) {
    try {

      if (req.user.role === Role.Trainer) {
        if (req.user._id.toString() !== trainerId) {
          return Promise.reject(new UnauthorizedException('Trainer can access only own package details!'));
        }
      }

      const result =
        await this.trainerPackageService.getPackagesByTrainerId(trainerId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer packages retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put('/:packageId')
  @ApiResponse({ status: 200, type: TrainerPackage })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async update(
    @Req() req: UserRequest,
    @Param('packageId') packageId: string,
    @Body() updateTrainerPackageDto: CreateTrainerPackageDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result = await this.trainerPackageService.update(
        packageId,
        trainerId,
        updateTrainerPackageDto,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer package updated successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Delete('/:packageId')
  @ApiResponse({ status: 200, type: TrainerPackage })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async deactivate(
    @Req() req: UserRequest,
    @Param('packageId') packageId: string,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result = await this.trainerPackageService.deactivate(packageId, trainerId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer package deactivated successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
