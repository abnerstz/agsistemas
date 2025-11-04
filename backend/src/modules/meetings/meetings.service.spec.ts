import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MeetingsService } from './meetings.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ConflictException } from '@nestjs/common';

describe('MeetingsService', () => {
  let service: MeetingsService;
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = {
      meeting: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        count: vi.fn(),
      },
      member: {
        findUnique: vi.fn(),
      },
      attendance: {
        create: vi.fn(),
        findUnique: vi.fn(),
        count: vi.fn(),
      },
    } as unknown as PrismaService;

    service = new MeetingsService(prisma);
  });

  describe('create', () => {
    it('should create a new meeting', async () => {
      const createDto = {
        title: 'Reunião Mensal',
        description: 'Reunião de acompanhamento',
        date: '2024-12-01T10:00:00Z',
        location: 'Escritório Central',
        isVirtual: false,
      };

      const expectedMeeting = {
        id: 'meeting-1',
        ...createDto,
        date: new Date(createDto.date),
        meetingUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.spyOn(prisma.meeting, 'create').mockResolvedValue(expectedMeeting as never);

      const result = await service.create(createDto);

      expect(result).toEqual(expectedMeeting);
    });
  });

  describe('checkIn', () => {
    it('should register attendance successfully', async () => {
      const checkInDto = {
        meetingId: 'meeting-1',
        memberId: 'member-1',
        isPresent: true,
      };

      const mockMeeting = { id: 'meeting-1', title: 'Test Meeting' };
      const mockMember = { id: 'member-1', fullName: 'John Doe' };
      const mockAttendance = {
        id: 'attendance-1',
        ...checkInDto,
        checkedInAt: new Date(),
      };

      vi.spyOn(prisma.meeting, 'findUnique').mockResolvedValue(mockMeeting as never);
      vi.spyOn(prisma.member, 'findUnique').mockResolvedValue(mockMember as never);
      vi.spyOn(prisma.attendance, 'findUnique').mockResolvedValue(null);
      vi.spyOn(prisma.attendance, 'create').mockResolvedValue(mockAttendance as never);

      const result = await service.checkIn(checkInDto);

      expect(result).toEqual(mockAttendance);
    });

    it('should throw ConflictException if already checked in', async () => {
      const checkInDto = {
        meetingId: 'meeting-1',
        memberId: 'member-1',
        isPresent: true,
      };

      const mockMeeting = { id: 'meeting-1' };
      const mockMember = { id: 'member-1' };
      const existingAttendance = { id: 'attendance-1', ...checkInDto };

      vi.spyOn(prisma.meeting, 'findUnique').mockResolvedValue(mockMeeting as never);
      vi.spyOn(prisma.member, 'findUnique').mockResolvedValue(mockMember as never);
      vi.spyOn(prisma.attendance, 'findUnique').mockResolvedValue(existingAttendance as never);

      await expect(service.checkIn(checkInDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('getMemberStats', () => {
    it('should return member attendance statistics', async () => {
      vi.spyOn(prisma.meeting, 'count').mockResolvedValue(10);
      vi.spyOn(prisma.attendance, 'count').mockResolvedValue(8);

      const result = await service.getMemberStats('member-1');

      expect(result).toEqual({
        totalMeetings: 10,
        attended: 8,
        attendanceRate: 80,
      });
    });
  });
});
