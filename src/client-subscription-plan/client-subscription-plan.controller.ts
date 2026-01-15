import { Controller, Get, SetMetadata, UseGuards, Req, Res, HttpStatus } from '@nestjs/common';
import { ClientSubscriptionPlanService } from './client-subscription-plan.service';
import { ClientSubscriptionPlan } from './entities/client-subscription-plan.entity';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { UserRequest } from '../../lib/requests/user.request';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import { Role } from '../../lib/common/enum';

@ApiTags('Client Subscription Plan')
@ApiBearerAuth()
@Controller('client-subscription-plan')
export class ClientSubscriptionPlanController {
  constructor(private readonly clientSubscriptionPlanService: ClientSubscriptionPlanService) {
  }

  @Get('/')
  @ApiResponse({ status: 200, type: [ClientSubscriptionPlan] })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async getAllClientSubscriptionPlans(@Req() req: UserRequest, @Res() res: Response) {
    try {

      const result = await this.clientSubscriptionPlanService.getAllClientSubscriptionPlans();

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Client subscription plans retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
