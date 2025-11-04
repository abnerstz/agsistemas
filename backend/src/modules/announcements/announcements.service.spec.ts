import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AnnouncementsService } from './announcements.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('AnnouncementsService', () => {
  let service: AnnouncementsService;
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = {
      announcement: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    } as unknown as PrismaService;

    service = new AnnouncementsService(prisma);
  });

  describe('create', () => {
    it('should create a new announcement', async () => {
      const createDto = {
        title: 'Novo Evento',
        content: 'Descrição do evento importante',
        authorName: 'Admin',
        isPinned: false,
      };

      const expectedAnnouncement = {
        id: 'announcement-1',
        ...createDto,
        publishedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.spyOn(prisma.announcement, 'create').mockResolvedValue(expectedAnnouncement as never);

      const result = await service.create(createDto);

      expect(result).toEqual(expectedAnnouncement);
    });
  });

  describe('togglePin', () => {
    it('should toggle pin status', async () => {
      const announcement = {
        id: 'announcement-1',
        title: 'Test',
        isPinned: false,
      };

      const updatedAnnouncement = { ...announcement, isPinned: true };

      vi.spyOn(prisma.announcement, 'findUnique').mockResolvedValue(announcement as never);
      vi.spyOn(prisma.announcement, 'update').mockResolvedValue(updatedAnnouncement as never);

      const result = await service.togglePin('announcement-1');

      expect(result.isPinned).toBe(true);
    });
  });

  describe('getRecent', () => {
    it('should return recent announcements', async () => {
      const mockAnnouncements = [
        { id: '1', title: 'Recent 1', publishedAt: new Date() },
        { id: '2', title: 'Recent 2', publishedAt: new Date() },
      ];

      vi.spyOn(prisma.announcement, 'findMany').mockResolvedValue(mockAnnouncements as never);

      const result = await service.getRecent();

      expect(result).toEqual(mockAnnouncements);
      expect(prisma.announcement.findMany).toHaveBeenCalledWith({
        take: 10,
        orderBy: { publishedAt: 'desc' },
      });
    });
  });
});
