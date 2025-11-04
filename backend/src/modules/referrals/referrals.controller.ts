import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ReferralsService } from './referrals.service';
import { CreateReferralDto } from './dto/create-referral.dto';
import { UpdateReferralStatusDto } from './dto/update-referral-status.dto';
import { ReferralStatus } from '../../common/enums';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('referrals')
@UseGuards(JwtAuthGuard)
export class ReferralsController {
  constructor(private readonly referralsService: ReferralsService) {}

  /**
   * POST /api/referrals
   * Criar nova indicação
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createReferralDto: CreateReferralDto) {
    return this.referralsService.create(createReferralDto);
  }

  /**
   * GET /api/referrals/sent/:memberId
   * Listar indicações enviadas pelo membro
   */
  @Get('sent/:memberId')
  findSent(@Param('memberId') memberId: string, @Query('status') status?: ReferralStatus) {
    return this.referralsService.findSent(memberId, status);
  }

  /**
   * GET /api/referrals/received/:memberId
   * Listar indicações recebidas pelo membro
   */
  @Get('received/:memberId')
  findReceived(@Param('memberId') memberId: string, @Query('status') status?: ReferralStatus) {
    return this.referralsService.findReceived(memberId, status);
  }

  /**
   * GET /api/referrals/stats
   * Obter estatísticas de indicações
   */
  @Get('stats')
  getStats(@Query('memberId') memberId?: string) {
    return this.referralsService.getStats(memberId);
  }

  /**
   * GET /api/referrals/:id
   * Buscar indicação por ID
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.referralsService.findOne(id);
  }

  /**
   * PATCH /api/referrals/:id/status
   * Atualizar status da indicação
   */
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() updateDto: UpdateReferralStatusDto) {
    return this.referralsService.updateStatus(id, updateDto);
  }
}
