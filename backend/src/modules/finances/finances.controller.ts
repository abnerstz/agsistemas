import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { FinancesService } from './finances.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { PaymentStatus } from '../../common/enums';

@Controller('finances')
export class FinancesController {
  constructor(private readonly financesService: FinancesService) {}

  // ==================== SUBSCRIPTIONS ====================

  /**
   * POST /api/finances/subscriptions
   * Criar nova assinatura (admin only)
   */
  @Post('subscriptions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  createSubscription(@Body() createSubscriptionDto: CreateSubscriptionDto) {
    return this.financesService.createSubscription(createSubscriptionDto);
  }

  /**
   * GET /api/finances/subscriptions
   * Listar assinaturas (admin only)
   */
  @Get('subscriptions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  findAllSubscriptions(
    @Query('memberId') memberId?: string,
    @Query('monthYear') monthYear?: string,
    @Query('unpaid') unpaid?: string,
  ) {
    return this.financesService.findAllSubscriptions({
      memberId,
      monthYear,
      unpaid: unpaid === 'true',
    });
  }

  /**
   * GET /api/finances/subscriptions/:id
   * Buscar assinatura por ID (admin only)
   */
  @Get('subscriptions/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  findOneSubscription(@Param('id') id: string) {
    return this.financesService.findOneSubscription(id);
  }

  /**
   * DELETE /api/finances/subscriptions/:id
   * Deletar assinatura (admin only)
   */
  @Delete('subscriptions/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeSubscription(@Param('id') id: string) {
    await this.financesService.removeSubscription(id);
  }

  // ==================== PAYMENTS ====================

  /**
   * POST /api/finances/payments
   * Criar pagamento (admin only)
   */
  @Post('payments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  createPayment(@Body() createPaymentDto: CreatePaymentDto) {
    return this.financesService.createPayment(createPaymentDto);
  }

  /**
   * GET /api/finances/payments
   * Listar pagamentos (admin only)
   */
  @Get('payments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  findAllPayments(@Query('status') status?: PaymentStatus) {
    return this.financesService.findAllPayments({ status });
  }

  /**
   * GET /api/finances/payments/:id
   * Buscar pagamento por ID (admin only)
   */
  @Get('payments/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  findOnePayment(@Param('id') id: string) {
    return this.financesService.findOnePayment(id);
  }

  /**
   * PATCH /api/finances/payments/:id/status
   * Atualizar status do pagamento (admin only)
   */
  @Patch('payments/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updatePaymentStatus(@Param('id') id: string, @Body() updateDto: UpdatePaymentStatusDto) {
    return this.financesService.updatePaymentStatus(id, updateDto);
  }

  // ==================== REPORTS ====================

  /**
   * GET /api/finances/reports/general
   * Relatório financeiro geral (admin only)
   */
  @Get('reports/general')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getFinancialReport() {
    return this.financesService.getFinancialReport();
  }

  /**
   * GET /api/finances/reports/member/:memberId
   * Histórico de pagamentos do membro (admin only)
   */
  @Get('reports/member/:memberId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getMemberPaymentHistory(@Param('memberId') memberId: string) {
    return this.financesService.getMemberPaymentHistory(memberId);
  }
}
