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

  @Post('subscriptions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  createSubscription(@Body() createSubscriptionDto: CreateSubscriptionDto) {
    return this.financesService.createSubscription(createSubscriptionDto);
  }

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

  @Get('subscriptions/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  findOneSubscription(@Param('id') id: string) {
    return this.financesService.findOneSubscription(id);
  }

  @Delete('subscriptions/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeSubscription(@Param('id') id: string) {
    await this.financesService.removeSubscription(id);
  }

  @Post('payments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  createPayment(@Body() createPaymentDto: CreatePaymentDto) {
    return this.financesService.createPayment(createPaymentDto);
  }

  @Get('payments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  findAllPayments(@Query('status') status?: PaymentStatus) {
    return this.financesService.findAllPayments({ status });
  }

  @Get('payments/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  findOnePayment(@Param('id') id: string) {
    return this.financesService.findOnePayment(id);
  }

  @Patch('payments/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updatePaymentStatus(@Param('id') id: string, @Body() updateDto: UpdatePaymentStatusDto) {
    return this.financesService.updatePaymentStatus(id, updateDto);
  }

  @Get('reports/general')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getFinancialReport() {
    return this.financesService.getFinancialReport();
  }

  @Get('reports/member/:memberId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getMemberPaymentHistory(@Param('memberId') memberId: string) {
    return this.financesService.getMemberPaymentHistory(memberId);
  }
}
