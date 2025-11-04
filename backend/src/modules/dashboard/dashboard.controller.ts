import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('admin/stats')
  @Roles('ADMIN')
  getAdminStats() {
    return this.dashboardService.getAdminStats();
  }

  @Get('member/:memberId/metrics')
  getMemberMetrics(
    @Param('memberId') memberId: string,
    @Query('period') period?: '7d' | '30d' | '90d' | '1y',
  ) {
    return this.dashboardService.getMemberMetrics(memberId, period);
  }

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
