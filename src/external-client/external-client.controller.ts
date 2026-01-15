import {
  Controller,
  Post,
  Body,
  SetMetadata,
  Req,
  UseGuards,
  Res,
  HttpStatus,
  Get,
  UseInterceptors,
  UploadedFile,
  Param,
  Put,
} from '@nestjs/common';
import { ExternalClientService } from './external-client.service';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ExternalClient } from './entities/external-client.entity';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { UserRequest } from '../../lib/requests/user.request';
import { Role } from '../../lib/common/enum';
import { AddExternalClientRequestDto } from './dto/add-external-client-request.dto';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdateExternalClientRequestDto } from './dto/update-external-client-request.dto';

@ApiTags('External Client')
@ApiBearerAuth()
@Controller('external-client')
export class ExternalClientController {
  constructor(private readonly externalClientService: ExternalClientService) {
  }

  @Post('/')
  @ApiResponse({ status: 201, type: ExternalClient })
  @SetMetadata('roles', [Role.Trainer])
  @UseInterceptors(FileInterceptor('photo'))
  @UseGuards(AuthGuard, RoleAuthGuard)
  async create(
    @Req() req: UserRequest,
    @Body() addExternalClientRequestDto: AddExternalClientRequestDto,
    @UploadedFile() photo: Express.Multer.File,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result = await this.externalClientService.create(trainerId, addExternalClientRequestDto, photo);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'External client created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/:externalClientId')
  @ApiResponse({ status: 200, type: ExternalClient })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getExternalClient(
    @Param('externalClientId') externalClientId: string,
    @Req() req: UserRequest,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result = await this.externalClientService.getExternalClientByIdAndTrainerId(externalClientId, trainerId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'External client retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Put('/:externalClientId')
  @ApiResponse({ status: 200, type: ExternalClient })
  @SetMetadata('roles', [Role.Trainer])
  @UseInterceptors(FileInterceptor('photo'))
  @UseGuards(AuthGuard, RoleAuthGuard)
  async updateExternalClientByTrainer(
    @Param('externalClientId') externalClientId: string,
    @Body() updateExternalClientRequestDto: UpdateExternalClientRequestDto,
    @UploadedFile() photo: Express.Multer.File,
    @Req() req: UserRequest,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result = await this.externalClientService.updateExternalClientByTrainer(externalClientId, trainerId, updateExternalClientRequestDto, photo);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'External client updated successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/')
  @ApiResponse({ status: 200, type: [ExternalClient] })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getExternalClients(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const trainerId = req.user._id;
      const result = await this.externalClientService.getExternalClients(trainerId);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'External clients retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
