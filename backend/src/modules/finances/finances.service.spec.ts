import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FinancesService } from './finances.service';
import { PrismaService } from '../../prisma/prisma.service';
import { PaymentStatus } from '../../common/enums';
import { ConflictException } from '@nestjs/common';

describe('FinancesService', () => {
  let service: FinancesService;
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = {
      subscription: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        delete: vi.fn(),
        count: vi.fn(),
      },
      payment: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      member: {
        findUnique: vi.fn(),
      },
    } as unknown as PrismaService;

    service = new FinancesService(prisma);
  });

  describe('createSubscription', () => {
    it('should create a new subscription', async () => {
      const createDto = {
        memberId: 'member-1',
        monthYear: '2024-01',
        amount: 100,
        dueDate: '2024-01-10',
      };

      const mockMember = { id: 'member-1', fullName: 'John Doe' };
      const expectedSubscription = {
        id: 'subscription-1',
        ...createDto,
        dueDate: new Date(createDto.dueDate),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.spyOn(prisma.member, 'findUnique').mockResolvedValue(mockMember as never);
      vi.spyOn(prisma.subscription, 'findUnique').mockResolvedValue(null);
      vi.spyOn(prisma.subscription, 'create').mockResolvedValue(expectedSubscription as never);

      const result = await service.createSubscription(createDto);

      expect(result).toEqual(expectedSubscription);
    });

    it('should throw ConflictException if subscription already exists', async () => {
      const createDto = {
        memberId: 'member-1',
        monthYear: '2024-01',
        amount: 100,
        dueDate: '2024-01-10',
      };

      const mockMember = { id: 'member-1' };
      const existingSubscription = { id: 'subscription-1', ...createDto };

      vi.spyOn(prisma.member, 'findUnique').mockResolvedValue(mockMember as never);
      vi.spyOn(prisma.subscription, 'findUnique').mockResolvedValue(existingSubscription as never);

      await expect(service.createSubscription(createDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('createPayment', () => {
    it('should create a new payment', async () => {
      const createDto = {
        subscriptionId: 'subscription-1',
        amount: 100,
        status: PaymentStatus.PAID,
        paidAt: '2024-01-05',
      };

      const mockSubscription = {
        id: 'subscription-1',
        payment: null,
      };

      const expectedPayment = {
        id: 'payment-1',
        ...createDto,
        paidAt: new Date(createDto.paidAt),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.spyOn(prisma.subscription, 'findUnique').mockResolvedValue(mockSubscription as never);
      vi.spyOn(prisma.payment, 'create').mockResolvedValue(expectedPayment as never);

      const result = await service.createPayment(createDto);

      expect(result).toEqual(expectedPayment);
    });
  });

  describe('getFinancialReport', () => {
    it('should return financial statistics', async () => {
      const mockPayments = [
        { status: PaymentStatus.PAID, amount: 100 },
        { status: PaymentStatus.PAID, amount: 150 },
        { status: PaymentStatus.PENDING, amount: 100 },
        { status: PaymentStatus.OVERDUE, amount: 100 },
      ];

      const mockPaidPayments = [{ amount: 100 }, { amount: 150 }];

      vi.spyOn(prisma.subscription, 'count').mockResolvedValue(10);
      vi.spyOn(prisma.payment, 'findMany')
        .mockResolvedValueOnce(mockPayments as never)
        .mockResolvedValueOnce(mockPaidPayments as never);

      const result = await service.getFinancialReport();

      expect(result).toEqual({
        totalSubscriptions: 10,
        totalPaid: 2,
        totalPending: 1,
        totalOverdue: 1,
        revenue: 250,
      });
    });
  });
});
