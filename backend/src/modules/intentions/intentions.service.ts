import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateIntentionDto } from './dto/create-intention.dto';
import { UpdateIntentionDto } from './dto/update-intention.dto';
import { Intention } from '@prisma/client';
import { IntentionStatus } from '../../common/enums';

@Injectable()
export class IntentionsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Criar nova intenção de participação
   */
  async create(createIntentionDto: CreateIntentionDto): Promise<Intention> {
    // Verificar se já existe intenção com este email
    const existingIntention = await this.prisma.intention.findFirst({
      where: {
        email: createIntentionDto.email,
        status: {
          in: [IntentionStatus.PENDING, IntentionStatus.APPROVED],
        },
      },
    });

    if (existingIntention) {
      throw new ConflictException('Já existe uma intenção pendente ou aprovada para este email');
    }

    return this.prisma.intention.create({
      data: createIntentionDto,
    });
  }

  /**
   * Listar intenções com filtros opcionais
   */
  async findAll(filters?: { status?: IntentionStatus; page?: number; limit?: number }): Promise<{
    data: Intention[];
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const where = filters?.status ? { status: filters.status } : {};

    const [data, total] = await Promise.all([
      this.prisma.intention.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.intention.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Buscar intenção por ID
   */
  async findOne(id: string): Promise<Intention> {
    const intention = await this.prisma.intention.findUnique({
      where: { id },
    });

    if (!intention) {
      throw new NotFoundException('Intenção não encontrada');
    }

    return intention;
  }

  /**
   * Aprovar ou recusar intenção
   */
  async updateStatus(id: string, updateDto: UpdateIntentionDto): Promise<Intention> {
    const intention = await this.findOne(id);

    // Validar transição de status
    if (intention.status !== IntentionStatus.PENDING) {
      throw new BadRequestException('Apenas intenções pendentes podem ser aprovadas ou recusadas');
    }

    if (updateDto.status === IntentionStatus.PENDING) {
      throw new BadRequestException('Não é possível voltar para status PENDING');
    }

    const updatedIntention = await this.prisma.intention.update({
      where: { id },
      data: {
        status: updateDto.status,
        reviewedAt: new Date(),
        reviewedBy: updateDto.reviewedBy || 'Admin',
      },
    });

    return updatedIntention;
  }

  /**
   * Deletar intenção (apenas para testes)
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id); // Verifica se existe
    await this.prisma.intention.delete({
      where: { id },
    });
  }
}
