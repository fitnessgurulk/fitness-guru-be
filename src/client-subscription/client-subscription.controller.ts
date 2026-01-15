import { Controller, Post, Body, HttpStatus, Res, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { ClientSubscriptionService } from './client-subscription.service';
import { CreateClientSubscriptionDto } from './dto/create-client-subscription.dto';
import { ErrorResponse } from '../../lib/responses/error.response';
import { ClientSubscriptionResponse } from './responses/client-subscription.response';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserRequest } from '../../lib/requests/user.request';
import { Role } from '../../lib/common/enum';
import { AuthGuard } from '../../lib/middlewares/auth.guard';
import { RoleAuthGuard } from '../../lib/middlewares/role-auth.guard';

@ApiTags('Client Subscription')
@ApiBearerAuth()
@Controller('client-subscription')
export class ClientSubscriptionController {
  constructor(private readonly clientSubscriptionService: ClientSubscriptionService) {
  }

  @Post('/')
  @ApiResponse({ type: ClientSubscriptionResponse })
  @SetMetadata('roles', [Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async create(
    @Req() req: UserRequest,
    @Body() createClientSubscriptionDto: CreateClientSubscriptionDto,
    @Res() res: Response,
  ) {
    try {
      const clientId = req.user._id;
      const result = await this.clientSubscriptionService.create(createClientSubscriptionDto, clientId);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.CREATED,
        result,
        'Client subscription created successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
