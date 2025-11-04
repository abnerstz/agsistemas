import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ReferralsService } from './referrals.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ReferralStatus } from '../../common/enums';
import { UnprocessableEntityException, NotFoundException } from '@nestjs/common';

describe('ReferralsService', () => {
  let service: ReferralsService;
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = {
      referral: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        count: vi.fn(),
        aggregate: vi.fn(),
      },
      member: {
        findUnique: vi.fn(),
      },
    } as unknown as PrismaService;

    service = new ReferralsService(prisma);
  });

  describe('create', () => {
    it('should create a new referral', async () => {
      const createDto = {
        fromMemberId: 'member-1',
        toMemberId: 'member-2',
        clientName: 'Client ABC',
        businessDescription: 'Great opportunity',
      };

      const mockFromMember = { id: 'member-1', status: 'ACTIVE' };
      const mockToMember = { id: 'member-2', status: 'ACTIVE' };
      const mockReferral = {
        id: 'ref-1',
        ...createDto,
        fromMember: mockFromMember,
        toMember: mockToMember,
        status: ReferralStatus.PENDING,
      };

      vi.spyOn(prisma.member, 'findUnique')
        .mockResolvedValueOnce(mockFromMember as never)
        .mockResolvedValueOnce(mockToMember as never);
      vi.spyOn(prisma.referral, 'create').mockResolvedValue(mockReferral as never);

      const result = await service.create(createDto);

      expect(result).toEqual(mockReferral);
    });

    it('should throw UnprocessableEntityException if referring to self', async () => {
      const createDto = {
        fromMemberId: 'member-1',
        toMemberId: 'member-1',
        clientName: 'Client ABC',
        businessDescription: 'Great opportunity',
      };

      await expect(service.create(createDto)).rejects.toThrow(UnprocessableEntityException);
    });

    it('should throw NotFoundException if member not found', async () => {
      const createDto = {
        fromMemberId: 'member-1',
        toMemberId: 'member-2',
        clientName: 'Client ABC',
        businessDescription: 'Great opportunity',
      };

      vi.spyOn(prisma.member, 'findUnique').mockResolvedValue(null);

      await expect(service.create(createDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getStats', () => {
    it('should return referral statistics', async () => {
      vi.spyOn(prisma.referral, 'count')
        .mockResolvedValueOnce(10) // total
        .mockResolvedValueOnce(3) // pending
        .mockResolvedValueOnce(4) // in progress
        .mockResolvedValueOnce(2) // closed won
        .mockResolvedValueOnce(1); // closed lost

      vi.spyOn(prisma.referral, 'aggregate').mockResolvedValue({
        _sum: { closedValue: 50000 },
      } as never);

      const result = await service.getStats('member-1');

      expect(result).toEqual({
        total: 10,
        pending: 3,
        inProgress: 4,
        closedWon: 2,
        closedLost: 1,
        totalValue: 50000,
      });
    });
  });
});
