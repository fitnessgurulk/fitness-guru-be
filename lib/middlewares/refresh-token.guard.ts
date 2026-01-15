import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnprocessableEntityException,
  Logger, ForbiddenException,
} from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import { JwtUtilityService } from '../services/jwt/jwt-utility.service';
import { ErrorResponse } from '../responses/error.response';
import { Role } from '../common/enum';
import { ClientService } from '../../src/client/client.service';
import { TrainerService } from '../../src/trainer/trainer.service';
import { Utils } from '../utils';

@Injectable()
export class RefreshTokenGuard implements CanActivate {
  private readonly logger = new Logger(RefreshTokenGuard.name);

  constructor(
    private readonly jwtUtilityService: JwtUtilityService,
    private readonly clientService: ClientService,
    private readonly trainerService: TrainerService,
    private readonly utils: Utils,
  ) {
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const response = context.switchToHttp().getResponse();
    const request = context.switchToHttp().getRequest();

    try {
      const authorizationHeader = request.headers['authorization'];

      if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
        return Promise.reject(
          new UnauthorizedException('Unauthorized: Bearer token missing!'),
        );
      }

      const token = authorizationHeader.split(' ')[1];

      const payload = await this.jwtUtilityService.verifyRefreshToken(token);

      this.logger.log(`Refresh token payload : ${JSON.stringify(payload)}`);

      let user = null;

      if (payload.role === Role.Client) {
        user = await this.clientService.getClientById(payload.userId);
      } else if (
        payload.role === Role.Trainer ||
        payload.role === Role.FitnessGuru
      ) {
        user = await this.trainerService.getTrainerById(payload.userId);
      }

      if (!user) {
        return Promise.reject(
          new UnprocessableEntityException('Unauthorized: User not found!'),
        );
      }

      const isValid = await this.utils.hashCheck(
        token,
        user.refreshToken,
      );

      if (!isValid) {
        return Promise.reject(new ForbiddenException('Access Denied'));
      }

      this.logger.log(
        `Adding user data to the request : ${JSON.stringify(user)}`,
      );

      request.user = user;

      return true;
    } catch (err) {
      ErrorResponse.sendErrorResponse(response, err);
    }
  }
}
