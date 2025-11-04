import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * GET /api/dashboard/admin/stats
   * Estatísticas gerais do sistema (admin only)
   */
  @Get('admin/stats')
  @Roles('ADMIN')
  getAdminStats() {
    return this.dashboardService.getAdminStats();
  }

  /**
   * GET /api/dashboard/member/:memberId/metrics
   * Métricas de performance do membro
   */
  @Get('member/:memberId/metrics')
  getMemberMetrics(
    @Param('memberId') memberId: string,
    @Query('period') period?: '7d' | '30d' | '90d' | '1y',
  ) {
    return this.dashboardService.getMemberMetrics(memberId, period);
  }

  /**
   * GET /api/dashboard/charts/:type
   * Dados para gráficos (admin only)
   */
  @Get('charts/:type')
  @Roles('ADMIN')
  getChartData(
    @Param('type') type: 'referrals' | 'meetings' | 'revenue',
    @Query('months') months?: string,
  ) {
    const monthsNumber = months ? parseInt(months, 10) : 6;
    return this.dashboardService.getChartData(type, monthsNumber);
  }
}
