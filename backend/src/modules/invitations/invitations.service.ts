import { Injectable, NotFoundException, BadRequestException, GoneException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { Invitation } from '@prisma/client';
import { IntentionStatus } from '../../common/enums';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class InvitationsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Criar convite a partir de uma intenção aprovada
   */
  async create(
    createInvitationDto: CreateInvitationDto,
  ): Promise<Invitation & { registrationLink: string }> {
    const { intentionId, expiresInDays = 7 } = createInvitationDto;

    // Verificar se a intenção existe e está aprovada
    const intention = await this.prisma.intention.findUnique({
      where: { id: intentionId },
    });

    if (!intention) {
      throw new NotFoundException('Intenção não encontrada');
    }

    if (intention.status !== IntentionStatus.APPROVED) {
      throw new BadRequestException('Apenas intenções aprovadas podem gerar convites');
    }

    // Verificar se já existe convite para esta intenção
    const existingInvitation = await this.prisma.invitation.findUnique({
      where: { intentionId },
    });

    if (existingInvitation) {
      throw new BadRequestException('Já existe um convite para esta intenção');
    }

    // Calcular data de expiração
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    // Gerar token único
    const token = uuidv4();

    // Criar convite
    const invitation = await this.prisma.invitation.create({
      data: {
        token,
        email: intention.email,
        intentionId,
        expiresAt,
      },
    });

    // Gerar link de cadastro
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const registrationLink = `${baseUrl}/register/${token}`;

    return {
      ...invitation,
      registrationLink,
    };
  }

  /**
   * Validar token de convite
   */
  async validateToken(token: string): Promise<{
    valid: boolean;
    email: string;
    intention: {
      fullName: string;
      businessArea: string;
    };
    expiresAt: Date;
  }> {
    const invitation = await this.prisma.invitation.findUnique({
      where: { token },
      include: {
        intention: true,
      },
    });

    if (!invitation) {
      throw new NotFoundException('Convite não encontrado');
    }

    // Verificar se já foi usado
    if (invitation.isUsed) {
      throw new GoneException('Este convite já foi utilizado');
    }

    // Verificar se expirou
    if (new Date() > invitation.expiresAt) {
      throw new GoneException('Este convite expirou');
    }

    return {
      valid: true,
      email: invitation.email,
      intention: {
        fullName: invitation.intention.fullName,
        businessArea: invitation.intention.businessArea,
      },
      expiresAt: invitation.expiresAt,
    };
  }

  /**
   * Marcar convite como usado
   */
  async markAsUsed(token: string): Promise<Invitation> {
    return this.prisma.invitation.update({
      where: { token },
      data: {
        isUsed: true,
        usedAt: new Date(),
      },
    });
  }

  /**
   * Buscar convite por token
   */
  async findByToken(token: string): Promise<Invitation | null> {
    return this.prisma.invitation.findUnique({
      where: { token },
      include: {
        intention: true,
      },
    });
  }

  /**
   * Listar todos os convites (admin)
   */
  async findAll(): Promise<Invitation[]> {
    return this.prisma.invitation.findMany({
      include: {
        intention: {
          select: {
            fullName: true,
            email: true,
            businessArea: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
