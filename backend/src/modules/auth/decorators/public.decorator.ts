import { SetMetadata } from '@nestjs/common';

/**
 * Decorator para marcar rotas como públicas (sem necessidade de autenticação)
 *
 * Uso:
 * @Public()
 * @Get('public-route')
 * publicRoute() { ... }
 */
export const Public = () => SetMetadata('isPublic', true);
