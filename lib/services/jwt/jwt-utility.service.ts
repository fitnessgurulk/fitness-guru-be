import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtUtilityService {
  private readonly logger = new Logger(JwtUtilityService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
  }

  async signAccessToken(payload: any) {
    try {
      return await this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_VERIFICATION_ACCESS_TOKEN_SECRET'),
        expiresIn: `${this.configService.get('JWT_VERIFICATION_ACCESS_TOKEN_EXPIRATION_TIME')}s`,
      });
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async signRefreshToken(payload: any) {
    try {
      return await this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_VERIFICATION_REFRESH_TOKEN_SECRET'),
        expiresIn: `${this.configService.get('JWT_VERIFICATION_REFRESH_TOKEN_EXPIRATION_TIME')}s`,
      });
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async verifyAccessToken(token: string) {
    try {
      return await this.jwtService.verifyAsync(token, {
        secret: this.configService.get('JWT_VERIFICATION_ACCESS_TOKEN_SECRET'),
      });
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async verifyRefreshToken(token: string) {
    try {
      return await this.jwtService.verifyAsync(token, {
        secret: this.configService.get('JWT_VERIFICATION_REFRESH_TOKEN_SECRET'),
      });
    } catch (e) {
      this.logger.error(e);
      return Promise.reject(e);
    }
  }

  async getTokens(payload: any) {
    const [accessToken, refreshToken] = await Promise.all([
      this.signAccessToken(payload),
      this.signRefreshToken(payload),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

}
