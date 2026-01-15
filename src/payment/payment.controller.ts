import { Controller, Post, Body, SetMetadata, UseGuards, HttpStatus, Res, Req } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { AuthGuard } from 'lib/middlewares/auth.guard';
import { Role } from 'lib/common/enum';
import { ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { RoleAuthGuard } from 'lib/middlewares/role-auth.guard';
import { ErrorResponse } from 'lib/responses/error.response';
import { SuccessResponse } from 'lib/responses/success.response';
import { UserRequest } from 'lib/requests/user.request';

@ApiTags('Payment')
@ApiBearerAuth()
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('generate-hash')
  @ApiResponse({ status: 200, type: String })
  @SetMetadata('roles', [Role.Trainer, Role.Client])
  @UseGuards(AuthGuard, RoleAuthGuard)
  async generateHash(
    @Req() req: UserRequest,
    @Res() res: Response
  ) {
    try {
      const userId = req.user._id;
      const role = req.user.role;
      const result = await this.paymentService.generateHash(userId, role);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Hash generated successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }

  @Post('verify-payment')
  @ApiResponse({ status: 200 })
  async verifyPayment(
    @Body() body: any,
    @Res() res: Response
  ) {
    try {
      await this.paymentService.verifyPayment(body);
      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        null,
        'Payment verified successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
