import { Injectable, Logger } from '@nestjs/common';
import { JwtUtilityService } from '../../lib/services/jwt/jwt-utility.service';
import { Role } from '../../lib/common/enum';
import { ClientService } from '../client/client.service';
import { TrainerService } from '../trainer/trainer.service';

@Injectable()
export class AuthService {

  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwtUtilityService: JwtUtilityService,
    private readonly clientService: ClientService,
    private readonly trainerService: TrainerService,
  ) {
  }

  async refreshTokens(userId: string, role: Role, email: string) {
    try {
      const { accessToken, refreshToken } = await this.jwtUtilityService.getTokens({ userId, role, email });

      if (role === Role.Client) {
        await this.clientService.updateRefreshToken(userId, refreshToken);
      }
      if (role === Role.Trainer || role === Role.FitnessGuru) {
        await this.trainerService.updateRefreshToken(userId, refreshToken);
      }
      return { accessToken, refreshToken };
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

}
