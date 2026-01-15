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
} from '@nestjs/common';
import { ClientService } from './client.service';
import { CreateClientDto } from './dto/create-client.dto';
import { ErrorResponse } from '../../lib/responses/error.response';
import { SuccessResponse } from '../../lib/responses/success.response';
import { LoginClientDto } from './dto/login-client.dto';
import { ClientAndTokenResponse } from './responses/client-and-token.response';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { Role } from '../../lib/common/enum';
import { UserRequest } from '../../lib/requests/user.request';
import { Client } from './entities/client.entity';
import { NewClientAndTokenResponse } from './responses/new-client-and-token.response';
import { AddPersonalAndFitnessInfoDto } from './dto/add-personal-and-fitness-info.dto';
import { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Client')
@ApiBearerAuth()
@Controller('client')
export class ClientController {
  constructor(private readonly clientService: ClientService) {
  }

  @Post('/register')
  @ApiResponse({ type: NewClientAndTokenResponse })
  async register(
    @Body() createClientDto: CreateClientDto,
    @Res() res: Response,
  ) {
    try {
      const result = await this.clientService.create(createClientDto);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Client registered successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/login')
  @ApiResponse({ status: 200, type: ClientAndTokenResponse })
  async login(@Body() loginClientDto: LoginClientDto, @Res() res: Response) {
    try {
      const result = await this.clientService.login(loginClientDto);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Client logged in successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/profile')
  @ApiResponse({ status: 200, type: Client })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getClientProfile(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const userId = req.user._id;
      const result = await this.clientService.getClientById(userId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Client profile retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/add-info')
  @ApiResponse({ type: Client })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async addPersonalAndFitnessInfo(
    @Req() req: UserRequest,
    @Body() addPersonalAndFitnessInfoDto: AddPersonalAndFitnessInfoDto,
    @Res() res: Response,
  ) {
    try {
      const userId = req.user._id;
      const result = await this.clientService.addPersonalAndFitnessInfo(
        userId,
        addPersonalAndFitnessInfoDto,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Client personal and fitness information added successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('/upload-profile-image')
  @ApiResponse({ type: Client })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadProfileImage(
    @Req() req: UserRequest,
    @UploadedFile() file: Express.Multer.File,
    @Res() res: Response,
  ) {
    try {
      const userId = req.user._id;
      const result = await this.clientService.uploadProfileImage(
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
}
