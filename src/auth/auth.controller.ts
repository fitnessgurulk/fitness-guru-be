import { Controller, Get, HttpStatus, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RefreshTokenGuard } from '../../lib/middlewares/refresh-token.guard';
import { UserRequest } from '../../lib/requests/user.request';
import { SuccessResponse } from '../../lib/responses/success.response';
import { ErrorResponse } from '../../lib/responses/error.response';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { TokenResponse } from './responses/token.response';
import { Response } from 'express';

@ApiTags('Auth')
@ApiBearerAuth()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {
  }

  @UseGuards(RefreshTokenGuard)
  @ApiResponse({ type: TokenResponse })
  @Get('refresh')
  async refreshTokens(@Req() req: UserRequest, @Res() res: Response) {
    try {

      const userId = req.user._id;
      const role = req.user.role;
      const email = req.user.email;
      const result = await this.authService.refreshTokens(userId, role, email);

      SuccessResponse.sendSuccessResponse(
        res,
        HttpStatus.OK,
        result,
        'Tokens retrieved successfully.',
      );
    } catch (err) {
      ErrorResponse.sendErrorResponse(res, err);
    }
  }
}
