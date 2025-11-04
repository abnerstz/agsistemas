import { describe, it, expect, beforeEach, vi } from 'vitest';
import { IntentionsService } from './intentions.service';
import { PrismaService } from '../../prisma/prisma.service';
import { IntentionStatus } from '../../common/enums';
import { ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';

describe('IntentionsService', () => {
  let service: IntentionsService;
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = {
      intention: {
        create: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        count: vi.fn(),
      },
    } as unknown as PrismaService;

    service = new IntentionsService(prisma);
  });

  describe('create', () => {
    it('should create a new intention', async () => {
      const createDto = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '11987654321',
        businessArea: 'Technology',
      };

      const expectedIntention = {
        id: '123',
        ...createDto,
        companyName: null,
        description: null,
        status: IntentionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
        reviewedAt: null,
        reviewedBy: null,
      };

      vi.spyOn(prisma.intention, 'findFirst').mockResolvedValue(null);
      vi.spyOn(prisma.intention, 'create').mockResolvedValue(expectedIntention);

      const result = await service.create(createDto);

      expect(result).toEqual(expectedIntention);
      expect(prisma.intention.create).toHaveBeenCalledWith({
        data: createDto,
      });
    });

    it('should throw ConflictException if email already exists', async () => {
      const createDto = {
        fullName: 'John Doe',
        email: 'existing@example.com',
        phone: '11987654321',
        businessArea: 'Technology',
      };

      vi.spyOn(prisma.intention, 'findFirst').mockResolvedValue({
        id: '123',
        email: 'existing@example.com',
        status: IntentionStatus.PENDING,
      } as never);

      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return paginated intentions', async () => {
      const mockIntentions = [
        {
          id: '1',
          fullName: 'John Doe',
          email: 'john@example.com',
          status: IntentionStatus.PENDING,
        },
        {
          id: '2',
          fullName: 'Jane Doe',
          email: 'jane@example.com',
          status: IntentionStatus.PENDING,
        },
      ];

      vi.spyOn(prisma.intention, 'findMany').mockResolvedValue(mockIntentions as never);
      vi.spyOn(prisma.intention, 'count').mockResolvedValue(2);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result.data).toEqual(mockIntentions);
      expect(result.meta).toEqual({
        total: 2,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });
  });

  describe('updateStatus', () => {
    it('should update intention status', async () => {
      const intentionId = '123';
      const mockIntention = {
        id: intentionId,
        status: IntentionStatus.PENDING,
      };

      const updatedIntention = {
        ...mockIntention,
        status: IntentionStatus.APPROVED,
        reviewedAt: new Date(),
      };

      vi.spyOn(prisma.intention, 'findUnique').mockResolvedValue(mockIntention as never);
      vi.spyOn(prisma.intention, 'update').mockResolvedValue(updatedIntention as never);

      const result = await service.updateStatus(intentionId, {
        status: IntentionStatus.APPROVED,
      });

      expect(result.status).toBe(IntentionStatus.APPROVED);
    });

    it('should throw NotFoundException if intention not found', async () => {
      vi.spyOn(prisma.intention, 'findUnique').mockResolvedValue(null);

      await expect(
        service.updateStatus('non-existent', { status: IntentionStatus.APPROVED }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if intention is not PENDING', async () => {
      vi.spyOn(prisma.intention, 'findUnique').mockResolvedValue({
        id: '123',
        status: IntentionStatus.APPROVED,
      } as never);

      await expect(
        service.updateStatus('123', { status: IntentionStatus.APPROVED }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
