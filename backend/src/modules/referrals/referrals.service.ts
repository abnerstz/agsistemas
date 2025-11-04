import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReferralDto } from './dto/create-referral.dto';
import { UpdateReferralStatusDto } from './dto/update-referral-status.dto';
import { Referral } from '@prisma/client';
import { ReferralStatus } from '../../common/enums';

@Injectable()
export class ReferralsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Criar nova indicação
   */
  async create(createReferralDto: CreateReferralDto): Promise<Referral> {
    const { fromMemberId, toMemberId } = createReferralDto;

    // Validar que não está indicando para si mesmo
    if (fromMemberId === toMemberId) {
      throw new UnprocessableEntityException('Você não pode fazer indicação para si mesmo');
    }

    // Verificar se os membros existem
    const [fromMember, toMember] = await Promise.all([
      this.prisma.member.findUnique({ where: { id: fromMemberId } }),
      this.prisma.member.findUnique({ where: { id: toMemberId } }),
    ]);

    if (!fromMember) {
      throw new NotFoundException('Membro que indica não encontrado');
    }

    if (!toMember) {
      throw new NotFoundException('Membro que recebe a indicação não encontrado');
    }

    // Verificar se ambos estão ativos
    if (fromMember.status !== 'ACTIVE') {
      throw new BadRequestException('Membro que indica não está ativo');
    }

    if (toMember.status !== 'ACTIVE') {
      throw new BadRequestException('Membro que recebe a indicação não está ativo');
    }

    // Criar indicação
    const referral = await this.prisma.referral.create({
      data: createReferralDto,
      include: {
        fromMember: {
          select: {
            id: true,
            fullName: true,
            businessArea: true,
            companyName: true,
          },
        },
        toMember: {
          select: {
            id: true,
            fullName: true,
            businessArea: true,
            companyName: true,
          },
        },
      },
    });

    return referral;
  }

  /**
   * Listar indicações enviadas por um membro
   */
  async findSent(memberId: string, status?: ReferralStatus): Promise<Referral[]> {
    const where: Record<string, unknown> = {
      fromMemberId: memberId,
    };

    if (status) {
      where.status = status;
    }

    return this.prisma.referral.findMany({
      where,
      include: {
        toMember: {
          select: {
            id: true,
            fullName: true,
            businessArea: true,
            companyName: true,
            phone: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Listar indicações recebidas por um membro
   */
  async findReceived(memberId: string, status?: ReferralStatus): Promise<Referral[]> {
    const where: Record<string, unknown> = {
      toMemberId: memberId,
    };

    if (status) {
      where.status = status;
    }

    return this.prisma.referral.findMany({
      where,
      include: {
        fromMember: {
          select: {
            id: true,
            fullName: true,
            businessArea: true,
            companyName: true,
            phone: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Buscar indicação por ID
   */
  async findOne(id: string): Promise<Referral> {
    const referral = await this.prisma.referral.findUnique({
      where: { id },
      include: {
        fromMember: {
          select: {
            id: true,
            fullName: true,
            businessArea: true,
            companyName: true,
          },
        },
        toMember: {
          select: {
            id: true,
            fullName: true,
            businessArea: true,
            companyName: true,
          },
        },
      },
    });

    if (!referral) {
      throw new NotFoundException('Indicação não encontrada');
    }

    return referral;
  }

  /**
   * Atualizar status da indicação
   */
  async updateStatus(id: string, updateDto: UpdateReferralStatusDto): Promise<Referral> {
    await this.findOne(id); // Valida se existe

    // Validar que status CLOSED_WON requer closedValue
    if (updateDto.status === ReferralStatus.CLOSED_WON && !updateDto.closedValue) {
      throw new BadRequestException('Valor fechado é obrigatório para status CLOSED_WON');
    }

    // Preparar dados de atualização
    const updateData: Record<string, unknown> = {
      status: updateDto.status,
      notes: updateDto.notes,
    };

    // Se for fechado (ganho ou perdido), adicionar data
    if (
      updateDto.status === ReferralStatus.CLOSED_WON ||
      updateDto.status === ReferralStatus.CLOSED_LOST
    ) {
      updateData.closedAt = new Date();
      if (updateDto.closedValue !== undefined) {
        updateData.closedValue = updateDto.closedValue;
      }
    }

    return this.prisma.referral.update({
      where: { id },
      data: updateData,
      include: {
        fromMember: {
          select: {
            id: true,
            fullName: true,
            businessArea: true,
          },
        },
        toMember: {
          select: {
            id: true,
            fullName: true,
            businessArea: true,
          },
        },
      },
    });
  }

  /**
   * Obter estatísticas de indicações
   */
  async getStats(memberId?: string): Promise<{
    total: number;
    pending: number;
    inProgress: number;
    closedWon: number;
    closedLost: number;
    totalValue: number;
  }> {
    const where = memberId ? { fromMemberId: memberId } : {};

    const [total, pending, inProgress, closedWon, closedLost, valueResult] = await Promise.all([
      this.prisma.referral.count({ where }),
      this.prisma.referral.count({ where: { ...where, status: ReferralStatus.PENDING } }),
      this.prisma.referral.count({ where: { ...where, status: ReferralStatus.IN_PROGRESS } }),
      this.prisma.referral.count({ where: { ...where, status: ReferralStatus.CLOSED_WON } }),
      this.prisma.referral.count({ where: { ...where, status: ReferralStatus.CLOSED_LOST } }),
      this.prisma.referral.aggregate({
        where: { ...where, status: ReferralStatus.CLOSED_WON },
        _sum: {
          closedValue: true,
        },
      }),
    ]);

    return {
      total,
      pending,
      inProgress,
      closedWon,
      closedLost,
      totalValue: valueResult._sum.closedValue || 0,
    };
  }
}
