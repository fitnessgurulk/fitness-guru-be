import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ErrorResponse } from '../responses/error.response';
import { Role } from '../common/enum';

@Injectable()
export class RoleAuthGuard implements CanActivate {
  private readonly logger = new Logger(RoleAuthGuard.name);

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    try {
      const requiredRoles = this.reflector.get<Role[]>(
        'roles',
        context.getHandler(),
      );

      if (!requiredRoles || requiredRoles.length === 0) {
        return Promise.reject(new ForbiddenException('Forbidden'));
      }

      this.logger.log(
        `RoleAuthGuard request user : ${JSON.stringify(request.user)}`,
      );

      const userRole = request.user.role;

      if (requiredRoles.includes(userRole)) {
        return true;
      }
      return Promise.reject(new ForbiddenException('Forbidden!'));
    } catch (err) {
      ErrorResponse.sendErrorResponse(response, err);
    }
  }
}
