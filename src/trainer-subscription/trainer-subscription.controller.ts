import { Controller, Post, Body, HttpStatus, Res, Req, SetMetadata, UseGuards, Get } from '@nestjs/common';
import { TrainerSubscriptionService } from './trainer-subscription.service';
import { CreateTrainerSubscriptionDto } from './dto/create-trainer-subscription.dto';
import { ErrorResponse } from '../../lib/responses/error.response';
import { TrainerSubscriptionResponse } from './responses/trainer-subscription.response';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserRequest } from '../../lib/requests/user.request';
import { Role, SubscriptionStatus } from '../../lib/common/enum';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';

@ApiTags('Trainer Subscription')
@ApiBearerAuth()
@Controller('trainer-subscription')
export class TrainerSubscriptionController {
  constructor(private readonly trainerSubscriptionService: TrainerSubscriptionService) {
  }

  @Post('/')
  @ApiResponse({ type: TrainerSubscriptionResponse })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async create(
    @Req() req: UserRequest,
    @Body() createTrainerSubscriptionDto: CreateTrainerSubscriptionDto,
    @Res() res: Response,
  ) {
    try {
      const trainerId = req.user._id;
      const result = await this.trainerSubscriptionService.create(createTrainerSubscriptionDto, trainerId);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Trainer subscription created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Get('/')
  @ApiResponse({ type: TrainerSubscriptionResponse })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getCurrentTrainerSubscription(@Req() req: UserRequest, @Res() res: Response) {
    try {
      const trainerId = req.user._id;
      const result = await this.trainerSubscriptionService.getTrainerSubscriptionByTrainerIdAndStatus(trainerId, SubscriptionStatus.Active);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Current trainer subscription retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
