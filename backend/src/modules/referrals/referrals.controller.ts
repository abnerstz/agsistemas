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

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createReferralDto: CreateReferralDto) {
    return this.referralsService.create(createReferralDto);
  }

  @Get('sent/:memberId')
  findSent(@Param('memberId') memberId: string, @Query('status') status?: ReferralStatus) {
    return this.referralsService.findSent(memberId, status);
  }

  @Get('received/:memberId')
  findReceived(@Param('memberId') memberId: string, @Query('status') status?: ReferralStatus) {
    return this.referralsService.findReceived(memberId, status);
  }

  @Get('stats')
  getStats(@Query('memberId') memberId?: string) {
    return this.referralsService.getStats(memberId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.referralsService.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() updateDto: UpdateReferralStatusDto) {
    return this.referralsService.updateStatus(id, updateDto);
  }
}
