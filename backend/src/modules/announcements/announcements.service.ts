import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { Announcement } from '@prisma/client';

@Injectable()
export class AnnouncementsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Criar novo anúncio
   */
  async create(createAnnouncementDto: CreateAnnouncementDto): Promise<Announcement> {
    return this.prisma.announcement.create({
      data: createAnnouncementDto,
    });
  }

  /**
   * Listar todos os anúncios
   */
  async findAll(filters?: { pinned?: boolean }): Promise<Announcement[]> {
    const where: Record<string, unknown> = {};

    if (filters?.pinned !== undefined) {
      where.isPinned = filters.pinned;
    }

    return this.prisma.announcement.findMany({
      where,
      orderBy: [
        { isPinned: 'desc' }, // Fixados primeiro
        { publishedAt: 'desc' }, // Mais recentes primeiro
      ],
    });
  }

  /**
   * Buscar anúncio por ID
   */
  async findOne(id: string): Promise<Announcement> {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
    });

    if (!announcement) {
      throw new NotFoundException('Anúncio não encontrado');
    }

    return announcement;
  }

  /**
   * Atualizar anúncio
   */
  async update(id: string, updateAnnouncementDto: UpdateAnnouncementDto): Promise<Announcement> {
    await this.findOne(id); // Verifica se existe

    return this.prisma.announcement.update({
      where: { id },
      data: updateAnnouncementDto,
    });
  }

  /**
   * Deletar anúncio
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id); // Verifica se existe
    await this.prisma.announcement.delete({
      where: { id },
    });
  }

  /**
   * Fixar/desafixar anúncio
   */
  async togglePin(id: string): Promise<Announcement> {
    const announcement = await this.findOne(id);

    return this.prisma.announcement.update({
      where: { id },
      data: {
        isPinned: !announcement.isPinned,
      },
    });
  }

  /**
   * Obter anúncios recentes (últimos 10)
   */
  async getRecent(): Promise<Announcement[]> {
    return this.prisma.announcement.findMany({
      take: 10,
      orderBy: {
        publishedAt: 'desc',
      },
    });
  }
}
