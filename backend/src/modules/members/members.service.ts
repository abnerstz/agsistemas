import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { InvitationsService } from '../invitations/invitations.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { Member } from '@prisma/client';
import { MemberStatus } from '../../common/enums';

@Injectable()
export class MembersService {
  constructor(
    private prisma: PrismaService,
    private invitationsService: InvitationsService,
  ) {}

  /**
   * Cadastrar novo membro via token de convite
   */
  async create(createMemberDto: CreateMemberDto): Promise<Member> {
    const { invitationToken, ...memberData } = createMemberDto;

    // 1. Validar token de convite
    const invitation = await this.invitationsService.findByToken(invitationToken);

    if (!invitation) {
      throw new NotFoundException('Convite não encontrado');
    }

    if (invitation.isUsed) {
      throw new BadRequestException('Este convite já foi utilizado');
    }

    if (new Date() > invitation.expiresAt) {
      throw new BadRequestException('Este convite expirou');
    }

    // 2. Verificar se email já está cadastrado
    const existingMember = await this.prisma.member.findUnique({
      where: { email: memberData.email },
    });

    if (existingMember) {
      throw new ConflictException('Já existe um membro cadastrado com este email');
    }

    // 3. Verificar CPF se fornecido
    if (memberData.cpf) {
      const existingCpf = await this.prisma.member.findUnique({
        where: { cpf: memberData.cpf },
      });

      if (existingCpf) {
        throw new ConflictException('Já existe um membro cadastrado com este CPF');
      }
    }

    // 4. Criar membro
    const member = await this.prisma.member.create({
      data: {
        ...memberData,
        invitationId: invitation.id,
        birthDate: memberData.birthDate ? new Date(memberData.birthDate) : null,
      },
    });

    // 5. Marcar convite como usado
    await this.invitationsService.markAsUsed(invitationToken);

    // 6. Verificar se já existe um User com este email e associar, ou criar novo
    const existingUser = await this.prisma.user.findUnique({
      where: { email: member.email },
    });

    if (existingUser) {
      // Se já existe User, associar ao Member
      await this.prisma.user.update({
        where: { id: existingUser.id },
        data: {
          memberId: member.id,
          role: 'MEMBER', // Garantir que o role seja MEMBER
        },
      });
    } else {
      // Se não existe, criar novo User
      await this.prisma.user.create({
        data: {
          email: member.email,
          role: 'MEMBER',
          memberId: member.id,
        },
      });
    }

    // 7. Simular envio de email de boas-vindas
    console.log('📧 Email de boas-vindas enviado para:', member.email);
    console.log('Assunto: Bem-vindo ao Grupo de Networking!');
    console.log('Conteúdo: Olá', member.fullName, ', seja bem-vindo(a)! 🎉');

    return member;
  }

  /**
   * Listar todos os membros com filtros opcionais
   */
  async findAll(filters?: {
    status?: MemberStatus;
    businessArea?: string;
    search?: string;
  }): Promise<Partial<Member>[]> {
    const where: Record<string, unknown> = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.businessArea) {
      where.businessArea = {
        contains: filters.businessArea,
        mode: 'insensitive',
      };
    }

    if (filters?.search) {
      where.OR = [
        { fullName: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
        { companyName: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.member.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        companyName: true,
        businessArea: true,
        jobTitle: true,
        status: true,
        photoUrl: true,
        joinedAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Buscar membro por ID com estatísticas
   */
  async findOne(id: string): Promise<
    Member & {
      stats: {
        referralsSent: number;
        referralsReceived: number;
        meetingsAttended: number;
      };
    }
  > {
    const member = await this.prisma.member.findUnique({
      where: { id },
    });

    if (!member) {
      throw new NotFoundException('Membro não encontrado');
    }

    // Buscar estatísticas
    const [referralsSent, referralsReceived, meetingsAttended] = await Promise.all([
      this.prisma.referral.count({
        where: { fromMemberId: id },
      }),
      this.prisma.referral.count({
        where: { toMemberId: id },
      }),
      this.prisma.attendance.count({
        where: { memberId: id, isPresent: true },
      }),
    ]);

    return {
      ...member,
      stats: {
        referralsSent,
        referralsReceived,
        meetingsAttended,
      },
    };
  }

  /**
   * Atualizar status do membro
   */
  async updateStatus(id: string, status: MemberStatus): Promise<Member> {
    await this.findOne(id); // Verifica se existe

    return this.prisma.member.update({
      where: { id },
      data: { status },
    });
  }

  /**
   * Deletar membro (apenas para testes)
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id); // Verifica se existe
    await this.prisma.member.delete({
      where: { id },
    });
  }
}
