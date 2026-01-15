import { Controller, Get, SetMetadata, UseGuards, Req, Res, HttpStatus } from '@nestjs/common';
import { TrainerSubscriptionPlan } from './entities/trainer-subscription-plan.entity';
import { Role } from '../../lib/common/enum';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { UserRequest } from '../../lib/requests/user.request';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import { TrainerSubscriptionPlanService } from './trainer-subscription-plan.service';

@ApiTags('Subscription Plan')
@ApiBearerAuth()
@Controller('trainer-subscription-plan')
export class TrainerSubscriptionPlanController {
  constructor(private readonly trainerSubscriptionPlanService: TrainerSubscriptionPlanService) {
  }

  @Get('/')
  @ApiResponse({ status: 200, type: [TrainerSubscriptionPlan] })
  @SetMetadata('roles', [Role.Trainer])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getAllTrainerSubscriptionPlans(@Req() req: UserRequest, @Res() res: Response) {
    try {

      const result = await this.trainerSubscriptionPlanService.getAllTrainerSubscriptionPlans();

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Trainer subscription plans retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
