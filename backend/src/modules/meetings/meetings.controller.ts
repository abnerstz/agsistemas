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
import { MeetingsService } from './meetings.service';
import { CreateMeetingDto } from './dto/create-meeting.dto';
import { UpdateMeetingDto } from './dto/update-meeting.dto';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';

@Controller('meetings')
export class MeetingsController {
  constructor(private readonly meetingsService: MeetingsService) {}

  /**
   * POST /api/meetings
   * Criar nova reunião (admin only)
   */
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createMeetingDto: CreateMeetingDto) {
    return this.meetingsService.create(createMeetingDto);
  }

  /**
   * GET /api/meetings
   * Listar reuniões
   */
  @Get()
  findAll(@Query('upcoming') upcoming?: string, @Query('past') past?: string) {
    return this.meetingsService.findAll({
      upcoming: upcoming === 'true',
      past: past === 'true',
    });
  }

  /**
   * GET /api/meetings/:id
   * Buscar reunião por ID
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.meetingsService.findOne(id);
  }

  /**
   * PATCH /api/meetings/:id
   * Atualizar reunião (admin only)
   */
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  update(@Param('id') id: string, @Body() updateMeetingDto: UpdateMeetingDto) {
    return this.meetingsService.update(id, updateMeetingDto);
  }

  /**
   * DELETE /api/meetings/:id
   * Deletar reunião (admin only)
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.meetingsService.remove(id);
  }

  /**
   * POST /api/meetings/check-in
   * Registrar presença
   */
  @Post('check-in')
  @HttpCode(HttpStatus.CREATED)
  checkIn(@Body() createAttendanceDto: CreateAttendanceDto) {
    return this.meetingsService.checkIn(createAttendanceDto);
  }

  /**
   * GET /api/meetings/stats/:memberId
   * Estatísticas de presença do membro
   */
  @Get('stats/:memberId')
  getMemberStats(@Param('memberId') memberId: string) {
    return this.meetingsService.getMemberStats(memberId);
  }
}
