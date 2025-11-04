import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMeetingDto } from './dto/create-meeting.dto';
import { UpdateMeetingDto } from './dto/update-meeting.dto';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { Meeting, Attendance } from '@prisma/client';

@Injectable()
export class MeetingsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Criar nova reunião
   */
  async create(createMeetingDto: CreateMeetingDto): Promise<Meeting> {
    return this.prisma.meeting.create({
      data: {
        ...createMeetingDto,
        date: new Date(createMeetingDto.date),
      },
    });
  }

  /**
   * Listar todas as reuniões
   */
  async findAll(filters?: { upcoming?: boolean; past?: boolean }): Promise<Meeting[]> {
    const where: Record<string, unknown> = {};

    if (filters?.upcoming) {
      where.date = { gte: new Date() };
    } else if (filters?.past) {
      where.date = { lt: new Date() };
    }

    return this.prisma.meeting.findMany({
      where,
      include: {
        attendances: {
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
        date: 'desc',
      },
    });
  }

  /**
   * Buscar reunião por ID
   */
  async findOne(id: string): Promise<Meeting> {
    const meeting = await this.prisma.meeting.findUnique({
      where: { id },
      include: {
        attendances: {
          include: {
            member: {
              select: {
                id: true,
                fullName: true,
                email: true,
                companyName: true,
                businessArea: true,
              },
            },
          },
        },
      },
    });

    if (!meeting) {
      throw new NotFoundException('Reunião não encontrada');
    }

    return meeting;
  }

  /**
   * Atualizar reunião
   */
  async update(id: string, updateMeetingDto: UpdateMeetingDto): Promise<Meeting> {
    await this.findOne(id); // Verifica se existe

    return this.prisma.meeting.update({
      where: { id },
      data: {
        ...updateMeetingDto,
        date: updateMeetingDto.date ? new Date(updateMeetingDto.date) : undefined,
      },
    });
  }

  /**
   * Deletar reunião
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id); // Verifica se existe
    await this.prisma.meeting.delete({
      where: { id },
    });
  }

  /**
   * Registrar presença (check-in)
   */
  async checkIn(createAttendanceDto: CreateAttendanceDto): Promise<Attendance> {
    const { meetingId, memberId } = createAttendanceDto;

    // Verificar se reunião existe
    await this.findOne(meetingId);

    // Verificar se membro existe
    const member = await this.prisma.member.findUnique({
      where: { id: memberId },
    });

    if (!member) {
      throw new NotFoundException('Membro não encontrado');
    }

    // Verificar se já fez check-in
    const existingAttendance = await this.prisma.attendance.findUnique({
      where: {
        meetingId_memberId: {
          meetingId,
          memberId,
        },
      },
    });

    if (existingAttendance) {
      throw new ConflictException('Check-in já realizado para esta reunião');
    }

    return this.prisma.attendance.create({
      data: createAttendanceDto,
    });
  }

  /**
   * Obter estatísticas de presença de um membro
   */
  async getMemberStats(memberId: string): Promise<{
    totalMeetings: number;
    attended: number;
    attendanceRate: number;
  }> {
    const [totalMeetings, attended] = await Promise.all([
      this.prisma.meeting.count({
        where: {
          date: { lt: new Date() },
        },
      }),
      this.prisma.attendance.count({
        where: {
          memberId,
          isPresent: true,
        },
      }),
    ]);

    return {
      totalMeetings,
      attended,
      attendanceRate: totalMeetings > 0 ? (attended / totalMeetings) * 100 : 0,
    };
  }
}
