import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
import { Subscription, Payment } from '@prisma/client';
import { PaymentStatus } from '../../common/enums';

@Injectable()
export class FinancesService {
  constructor(private prisma: PrismaService) {}

  // ==================== SUBSCRIPTIONS ====================

  /**
   * Criar nova assinatura (mensalidade)
   */
  async createSubscription(createSubscriptionDto: CreateSubscriptionDto): Promise<Subscription> {
    const { memberId, monthYear } = createSubscriptionDto;

    // Verificar se membro existe
    const member = await this.prisma.member.findUnique({
      where: { id: memberId },
    });

    if (!member) {
      throw new NotFoundException('Membro não encontrado');
    }

    // Verificar se já existe assinatura para este mês/ano
    const existingSubscription = await this.prisma.subscription.findUnique({
      where: {
        memberId_monthYear: {
          memberId,
          monthYear,
        },
      },
    });

    if (existingSubscription) {
      throw new ConflictException('Já existe uma assinatura para este membro neste mês/ano');
    }

    return this.prisma.subscription.create({
      data: {
        ...createSubscriptionDto,
        dueDate: new Date(createSubscriptionDto.dueDate),
      },
    });
  }

  /**
   * Listar todas as assinaturas
   */
  async findAllSubscriptions(filters?: {
    memberId?: string;
    monthYear?: string;
    unpaid?: boolean;
  }): Promise<Subscription[]> {
    const where: Record<string, unknown> = {};

    if (filters?.memberId) {
      where.memberId = filters.memberId;
    }

    if (filters?.monthYear) {
      where.monthYear = filters.monthYear;
    }

    if (filters?.unpaid) {
      where.payment = null;
    }

    return this.prisma.subscription.findMany({
      where,
      include: {
        member: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        payment: true,
      },
      orderBy: {
        dueDate: 'desc',
      },
    });
  }

  /**
   * Buscar assinatura por ID
   */
  async findOneSubscription(id: string): Promise<Subscription> {
    const subscription = await this.prisma.subscription.findUnique({
      where: { id },
      include: {
        member: true,
        payment: true,
      },
    });

    if (!subscription) {
      throw new NotFoundException('Assinatura não encontrada');
    }

    return subscription;
  }

  /**
   * Deletar assinatura
   */
  async removeSubscription(id: string): Promise<void> {
    await this.findOneSubscription(id); // Verifica se existe
    await this.prisma.subscription.delete({
      where: { id },
    });
  }

  // ==================== PAYMENTS ====================

  /**
   * Criar pagamento
   */
  async createPayment(createPaymentDto: CreatePaymentDto): Promise<Payment> {
    const { subscriptionId } = createPaymentDto;

    // Verificar se assinatura existe
    const subscription = await this.prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: { payment: true },
    });

    if (!subscription) {
      throw new NotFoundException('Assinatura não encontrada');
    }

    // Verificar se já existe pagamento para esta assinatura
    if (subscription.payment) {
      throw new ConflictException('Já existe um pagamento para esta assinatura');
    }

    return this.prisma.payment.create({
      data: {
        ...createPaymentDto,
        paidAt: createPaymentDto.paidAt ? new Date(createPaymentDto.paidAt) : null,
      },
    });
  }

  /**
   * Listar todos os pagamentos
   */
  async findAllPayments(filters?: { status?: PaymentStatus }): Promise<Payment[]> {
    const where: Record<string, unknown> = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    return this.prisma.payment.findMany({
      where,
      include: {
        subscription: {
          include: {
            member: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Buscar pagamento por ID
   */
  async findOnePayment(id: string): Promise<Payment> {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        subscription: {
          include: {
            member: true,
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Pagamento não encontrado');
    }

    return payment;
  }

  /**
   * Atualizar status do pagamento
   */
  async updatePaymentStatus(id: string, updateDto: UpdatePaymentStatusDto): Promise<Payment> {
    await this.findOnePayment(id); // Verifica se existe

    // Se status for PAID, garantir que paidAt está preenchido
    if (updateDto.status === PaymentStatus.PAID && !updateDto.paidAt) {
      updateDto.paidAt = new Date().toISOString();
    }

    return this.prisma.payment.update({
      where: { id },
      data: {
        ...updateDto,
        paidAt: updateDto.paidAt ? new Date(updateDto.paidAt) : undefined,
      },
    });
  }

  // ==================== REPORTS ====================

  /**
   * Obter relatório financeiro geral
   */
  async getFinancialReport(): Promise<{
    totalSubscriptions: number;
    totalPaid: number;
    totalPending: number;
    totalOverdue: number;
    revenue: number;
  }> {
    const [totalSubscriptions, payments, paidPayments] = await Promise.all([
      this.prisma.subscription.count(),
      this.prisma.payment.findMany({
        select: {
          status: true,
          amount: true,
        },
      }),
      this.prisma.payment.findMany({
        where: {
          status: PaymentStatus.PAID,
        },
        select: {
          amount: true,
        },
      }),
    ]);

    const totalPaid = payments.filter((p) => p.status === PaymentStatus.PAID).length;
    const totalPending = payments.filter((p) => p.status === PaymentStatus.PENDING).length;
    const totalOverdue = payments.filter((p) => p.status === PaymentStatus.OVERDUE).length;
    const revenue = paidPayments.reduce((sum, p) => sum + p.amount, 0);

    return {
      totalSubscriptions,
      totalPaid,
      totalPending,
      totalOverdue,
      revenue,
    };
  }

  /**
   * Obter histórico de pagamentos de um membro
   */
  async getMemberPaymentHistory(memberId: string): Promise<
    Array<{
      subscription: Subscription;
      payment: Payment | null;
    }>
  > {
    const subscriptions = await this.prisma.subscription.findMany({
      where: { memberId },
      include: {
        payment: true,
      },
      orderBy: {
        dueDate: 'desc',
      },
    });

    return subscriptions.map((sub) => ({
      subscription: sub,
      payment: sub.payment,
    }));
  }
}
