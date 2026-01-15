import {
  Controller,
  Post,
  Body,
  Res,
  HttpStatus,
  Get,
  SetMetadata,
  UseGuards,
  Req,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Put,
  Delete,
} from '@nestjs/common';
import { TrainerService } from './trainer.service';
import { CreateTrainerDto } from './dto/create-trainer.dto';
import { ErrorResponse } from '../../lib/responses/error.response';
import { SuccessResponse } from '../../lib/responses/success.response';
import { LoginTrainerDto } from './dto/login-trainer.dto';
import { TrainerAndTokenResponse } from './responses/trainer-and-token.response';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { Role } from '../../lib/common/enum';
import { UserRequest } from '../../lib/requests/user.request';
import { Trainer } from './entities/trainer.entity';
import { NewTrainerAndTokenResponse } from './responses/new-trainer-and-token.response';
import { AddCareerDetailsDto } from './dto/add-career-details.dto';
import { Response } from 'express';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { UpdateTrainerDto } from './dto/update-trainer.dto';

@ApiTags('Trainer')
@ApiBearerAuth()
@Controller('trainer')
export class TrainerController {
  constructor(private readonly trainerService: TrainerService) {
  }

  @Post('/register')
  @ApiResponse({ type: NewTrainerAndTokenResponse })
  async register(
    @Body() createTrainerDto: CreateTrainerDto,
    @Res() res: Response,
  ) {
    try {
      const result = await this.trainerService.create(createTrainerDto);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Trainer registered successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/login')
  @ApiResponse({ status: 200, type: TrainerAndTokenResponse })
  async login(@Body() loginTrainerDto: LoginTrainerDto, @Res() res: Response) {
    try {
      const result = await this.trainerService.login(loginTrainerDto);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer logged in successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/profile')
  @ApiResponse({ status: 200, type: Trainer })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getTrainerProfile(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const userId = req.user._id;
      const result = await this.trainerService.getTrainerById(userId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer profile retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/')
  @ApiResponse({ status: 200, type: [Trainer] })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getAllTrainers(@Res() res: Response) {
    try {
      const result = await this.trainerService.getAllTrainers();

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainers retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/add-career-details')
  @ApiResponse({ type: Trainer })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async addCareerDetails(
    @Req() req: UserRequest,
    @Body() addCareerDetailsDto: AddCareerDetailsDto,
    @UploadedFile() file: Express.Multer.File,
    @Res() res: Response,
  ) {
    try {
      const userId = req.user._id;
      const result = await this.trainerService.addCareerDetails(
        userId,
        addCareerDetailsDto,
        file,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer career details added successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put()
  @ApiResponse({ type: Trainer })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  @UseInterceptors(FileInterceptor('trainerCertification'))
  async updateTrainer(
    @Req() req: UserRequest,
    @Body() updateTrainerDto: UpdateTrainerDto,
    @Res() res: Response,
    @UploadedFile() trainerCertification: Express.Multer.File,
  ) {
    try {
      const userId = req.user._id;
      const result = await this.trainerService.updateTrainer(
        userId,
        updateTrainerDto,
        trainerCertification,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer updated successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/upload-portfolios')
  @ApiResponse({ type: Trainer })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadPortfolios(
    @Req() req: UserRequest,
    @UploadedFiles() files: Express.Multer.File[],
    @Res() res: Response,
  ) {
    try {
      const userId = req.user._id;
      const result = await this.trainerService.uploadPortfolios(
        userId,
        files,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Portfolios uploaded successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Delete('/delete-portfolio')
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async deletePortfolio(
    @Req() req: any,
    @Body('fileKey') fileKey: string,
    @Res() res: Response,
  ) {
    try {
      const userId = req.user._id;
      const result = await this.trainerService.deletePortfolioFile(userId, fileKey);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Portfolio file deleted successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/upload-profile-image')
  @ApiResponse({ type: Trainer })
  @SetMetadata('roles', [Role.Trainer, Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadProfileImage(
    @Req() req: UserRequest,
    @UploadedFile() file: Express.Multer.File,
    @Res() res: Response,
  ) {
    try {
      const userId = req.user._id;
      const result = await this.trainerService.uploadProfileImage(
        userId,
        file,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Profile image uploaded successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/assignable-fitness-guru')
  @ApiResponse({ status: 200, type: Trainer })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getAssignableFitnessGuru(@Res() res: Response) {
    try {
      const result = await this.trainerService.getAssignableFitnessGuru();

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Assignable fitness guru retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
