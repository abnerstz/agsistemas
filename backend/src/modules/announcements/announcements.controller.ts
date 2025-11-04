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
import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';

@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  /**
   * POST /api/announcements
   * Criar novo anúncio (admin only)
   */
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createAnnouncementDto: CreateAnnouncementDto) {
    return this.announcementsService.create(createAnnouncementDto);
  }

  /**
   * GET /api/announcements
   * Listar anúncios
   */
  @Get()
  findAll(@Query('pinned') pinned?: string) {
    return this.announcementsService.findAll({
      pinned: pinned === 'true' ? true : pinned === 'false' ? false : undefined,
    });
  }

  /**
   * GET /api/announcements/recent
   * Obter anúncios recentes
   */
  @Get('recent')
  getRecent() {
    return this.announcementsService.getRecent();
  }

  /**
   * GET /api/announcements/:id
   * Buscar anúncio por ID
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.announcementsService.findOne(id);
  }

  /**
   * PATCH /api/announcements/:id
   * Atualizar anúncio (admin only)
   */
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  update(@Param('id') id: string, @Body() updateAnnouncementDto: UpdateAnnouncementDto) {
    return this.announcementsService.update(id, updateAnnouncementDto);
  }

  /**
   * DELETE /api/announcements/:id
   * Deletar anúncio (admin only)
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.announcementsService.remove(id);
  }

  /**
   * PATCH /api/announcements/:id/toggle-pin
   * Fixar/desafixar anúncio (admin only)
   */
  @Patch(':id/toggle-pin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  togglePin(@Param('id') id: string) {
    return this.announcementsService.togglePin(id);
  }
}
