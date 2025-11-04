import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * Admin Guard - Protects routes that require admin access
 * Validates the X-Admin-Secret header against ADMIN_SECRET environment variable
 */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const adminSecret = request.headers['x-admin-secret'];

    if (!adminSecret) {
      throw new UnauthorizedException('Admin secret header is required');
    }

    if (adminSecret !== process.env.ADMIN_SECRET) {
      throw new UnauthorizedException('Invalid admin secret');
    }

    return true;
  }
}
