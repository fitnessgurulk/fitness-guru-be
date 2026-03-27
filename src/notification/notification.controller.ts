import {
  Controller,
  Post,
  Patch,
  Body,
  HttpStatus,
  Res,
  Req,
  SetMetadata,
  UseGuards,
  Delete,
  Get,
  Query,
  Param,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { RegisterDeviceTokenDto } from './dto/register-device-token.dto';
import { SendNotificationToUserDto } from './dto/send-notification-to-user.dto';
import { SendNotificationToDeviceDto } from './dto/send-notification-to-device.dto';
import { SendNotificationToTopicDto } from './dto/send-notification-to-topic.dto';
import { GetUsersWithTokensQueryDto } from './dto/get-users-with-tokens.dto';
import { ListInAppNotificationsQueryDto } from './dto/list-in-app-notifications-query.dto';
import { DeleteInAppNotificationParamDto } from './dto/delete-in-app-notification-param.dto';
import { ErrorResponse } from '../../lib/responses/error.response';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserRequest } from '../../lib/requests/user.request';
import { Role } from '../../lib/common/enum';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { getMongoUserIdFromRequestUser } from '../../lib/utils/request-user-id.util';

@ApiTags('Notification')
@ApiBearerAuth()
@Controller('notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('register-device-token')
  @ApiResponse({ status: 200 })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async registerDeviceToken(
    @Req() req: UserRequest,
    @Body() registerDeviceTokenDto: RegisterDeviceTokenDto,
    @Res() res: Response,
  ) {
    try {
      const userId = getMongoUserIdFromRequestUser(req.user);
      const role = req.user.role;
      const result = await this.notificationService.registerDeviceToken(
        userId,
        role,
        registerDeviceTokenDto.deviceToken,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Device token registered successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Delete('remove-device-token')
  @ApiResponse({ status: 200 })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async removeDeviceToken(
    @Req() req: UserRequest,
    @Body() registerDeviceTokenDto: RegisterDeviceTokenDto,
    @Res() res: Response,
  ) {
    try {
      const userId = getMongoUserIdFromRequestUser(req.user);
      const role = req.user.role;
      const result = await this.notificationService.removeDeviceToken(
        userId,
        role,
        registerDeviceTokenDto.deviceToken,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Device token removed successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('send-to-user')
  @ApiResponse({ status: 200 })
  @SetMetadata('roles', [Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async sendNotificationToUser(
    @Body() sendNotificationToUserDto: SendNotificationToUserDto,
    @Res() res: Response,
  ) {
    try {
      const result = await this.notificationService.sendNotificationToUser(
        sendNotificationToUserDto,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Notification sent successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('send-to-device')
  @ApiResponse({ status: 200 })
  @SetMetadata('roles', [Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async sendNotificationToDevice(
    @Body() sendNotificationToDeviceDto: SendNotificationToDeviceDto,
    @Res() res: Response,
  ) {
    try {
      const { deviceToken, title, body, data, imageUrl, forUserId } = sendNotificationToDeviceDto;
      const result = await this.notificationService.sendNotificationToDevice(
        deviceToken,
        title,
        body,
        data,
        imageUrl,
        forUserId,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Notification sent successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('send-to-topic')
  @ApiResponse({ status: 200 })
  @SetMetadata('roles', [Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async sendNotificationToTopic(
    @Body() sendNotificationToTopicDto: SendNotificationToTopicDto,
    @Res() res: Response,
  ) {
    try {
      const { topic, title, body, data, imageUrl } = sendNotificationToTopicDto;
      const result = await this.notificationService.sendNotificationToTopic(
        topic,
        title,
        body,
        data,
        imageUrl,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Notification sent successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('in-app')
  @ApiResponse({ status: 200 })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getInAppNotifications(
    @Req() req: UserRequest,
    @Query() query: ListInAppNotificationsQueryDto,
    @Res() res: Response,
  ) {
    try {
      const userId = getMongoUserIdFromRequestUser(req.user);
      const limit = query.limit ?? 50;
      const result = await this.notificationService.getInAppNotificationsForUser(userId, limit);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'In-app notifications retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Patch('in-app/mark-all-read')
  @ApiResponse({ status: 200 })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async markAllInAppNotificationsRead(
    @Req() req: UserRequest,
    @Res() res: Response,
  ) {
    try {
      const userId = getMongoUserIdFromRequestUser(req.user);
      const result = await this.notificationService.markAllInAppNotificationsRead(
        userId,
      );
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'In-app notifications marked as read.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Delete('in-app/:notificationId')
  @ApiResponse({ status: 200 })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async deleteInAppNotification(
    @Req() req: UserRequest,
    @Param() params: DeleteInAppNotificationParamDto,
    @Res() res: Response,
  ) {
    try {
      const userId = getMongoUserIdFromRequestUser(req.user);
      const result = await this.notificationService.deleteInAppNotification(
        userId,
        params.notificationId,
      );

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'In-app notification deleted.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('users-with-tokens')
  @ApiResponse({ status: 200 })
  @SetMetadata('roles', [Role.FitnessGuru])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getUsersWithDeviceTokens(
    @Query() query: GetUsersWithTokensQueryDto,
    @Res() res: Response,
  ) {
    try {
      const result = await this.notificationService.getUsersWithDeviceTokens(query.role);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Users with device tokens retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}

