import { UseGuards, applyDecorators } from '@nestjs/common';
import { AdminGuard } from '../guards/admin.guard';

/**
 * Decorator to protect routes with Admin authentication
 * Usage: @Admin() on controller methods or entire controllers
 */
export function Admin() {
  return applyDecorators(UseGuards(AdminGuard));
}
