import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IntentionStatus, ReferralStatus, PaymentStatus } from '../../common/enums';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  /**
   * Obter estatísticas gerais do sistema (Admin Dashboard)
   */
  async getAdminStats(): Promise<{
    members: {
      total: number;
      active: number;
      inactive: number;
      suspended: number;
    };
    intentions: {
      total: number;
      pending: number;
      approved: number;
      rejected: number;
    };
    referrals: {
      total: number;
      pending: number;
      inProgress: number;
      closedWon: number;
      closedLost: number;
      totalValue: number;
    };
    meetings: {
      total: number;
      upcoming: number;
      averageAttendance: number;
    };
    finances: {
      totalRevenue: number;
      pendingPayments: number;
      overduePayments: number;
    };
  }> {
    // Members stats
    const [totalMembers, activeMembers, inactiveMembers, suspendedMembers] = await Promise.all([
      this.prisma.member.count(),
      this.prisma.member.count({ where: { status: 'ACTIVE' } }),
      this.prisma.member.count({ where: { status: 'INACTIVE' } }),
      this.prisma.member.count({ where: { status: 'SUSPENDED' } }),
    ]);

    // Intentions stats
    const [totalIntentions, pendingIntentions, approvedIntentions, rejectedIntentions] =
      await Promise.all([
        this.prisma.intention.count(),
        this.prisma.intention.count({ where: { status: IntentionStatus.PENDING } }),
        this.prisma.intention.count({ where: { status: IntentionStatus.APPROVED } }),
        this.prisma.intention.count({ where: { status: IntentionStatus.REJECTED } }),
      ]);

    // Referrals stats
    const [
      totalReferrals,
      pendingReferrals,
      inProgressReferrals,
      closedWonReferrals,
      closedLostReferrals,
      referralValue,
    ] = await Promise.all([
      this.prisma.referral.count(),
      this.prisma.referral.count({ where: { status: ReferralStatus.PENDING } }),
      this.prisma.referral.count({ where: { status: ReferralStatus.IN_PROGRESS } }),
      this.prisma.referral.count({ where: { status: ReferralStatus.CLOSED_WON } }),
      this.prisma.referral.count({ where: { status: ReferralStatus.CLOSED_LOST } }),
      this.prisma.referral.aggregate({
        where: { status: ReferralStatus.CLOSED_WON },
        _sum: { closedValue: true },
      }),
    ]);

    // Meetings stats
    const [totalMeetings, upcomingMeetings, totalAttendances] = await Promise.all([
      this.prisma.meeting.count(),
      this.prisma.meeting.count({ where: { date: { gte: new Date() } } }),
      this.prisma.attendance.count({ where: { isPresent: true } }),
    ]);

    // Finances stats
    const [paidPayments, pendingPayments, overduePayments] = await Promise.all([
      this.prisma.payment.aggregate({
        where: { status: PaymentStatus.PAID },
        _sum: { amount: true },
      }),
      this.prisma.payment.count({ where: { status: PaymentStatus.PENDING } }),
      this.prisma.payment.count({ where: { status: PaymentStatus.OVERDUE } }),
    ]);

    return {
      members: {
        total: totalMembers,
        active: activeMembers,
        inactive: inactiveMembers,
        suspended: suspendedMembers,
      },
      intentions: {
        total: totalIntentions,
        pending: pendingIntentions,
        approved: approvedIntentions,
        rejected: rejectedIntentions,
      },
      referrals: {
        total: totalReferrals,
        pending: pendingReferrals,
        inProgress: inProgressReferrals,
        closedWon: closedWonReferrals,
        closedLost: closedLostReferrals,
        totalValue: referralValue._sum.closedValue || 0,
      },
      meetings: {
        total: totalMeetings,
        upcoming: upcomingMeetings,
        averageAttendance: totalMeetings > 0 ? totalAttendances / totalMeetings : 0,
      },
      finances: {
        totalRevenue: paidPayments._sum.amount || 0,
        pendingPayments,
        overduePayments,
      },
    };
  }

  /**
   * Obter métricas de performance de um membro
   */
  async getMemberMetrics(
    memberId: string,
    period: '7d' | '30d' | '90d' | '1y' = '30d',
  ): Promise<{
    referrals: {
      sent: number;
      received: number;
      conversionRate: number;
      totalValue: number;
    };
    meetings: {
      attended: number;
      attendanceRate: number;
    };
    oneOnOnes: {
      completed: number;
    };
  }> {
    const periodDays = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '1y': 365,
    };

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays[period]);

    // Referrals stats
    const [referralsSent, referralsReceived, closedWonReferrals, referralValue] = await Promise.all(
      [
        this.prisma.referral.count({
          where: {
            fromMemberId: memberId,
            createdAt: { gte: startDate },
          },
        }),
        this.prisma.referral.count({
          where: {
            toMemberId: memberId,
            createdAt: { gte: startDate },
          },
        }),
        this.prisma.referral.count({
          where: {
            fromMemberId: memberId,
            status: ReferralStatus.CLOSED_WON,
            createdAt: { gte: startDate },
          },
        }),
        this.prisma.referral.aggregate({
          where: {
            fromMemberId: memberId,
            status: ReferralStatus.CLOSED_WON,
            createdAt: { gte: startDate },
          },
          _sum: { closedValue: true },
        }),
      ],
    );

    // Meetings stats
    const [meetingsAttended, totalMeetings] = await Promise.all([
      this.prisma.attendance.count({
        where: {
          memberId,
          isPresent: true,
          createdAt: { gte: startDate },
        },
      }),
      this.prisma.meeting.count({
        where: {
          date: {
            gte: startDate,
            lt: new Date(),
          },
        },
      }),
    ]);

    // OneOnOnes stats
    const oneOnOnesCompleted = await this.prisma.oneOnOne.count({
      where: {
        OR: [{ initiatorId: memberId }, { receiverId: memberId }],
        completedAt: { not: null },
        createdAt: { gte: startDate },
      },
    });

    return {
      referrals: {
        sent: referralsSent,
        received: referralsReceived,
        conversionRate: referralsSent > 0 ? (closedWonReferrals / referralsSent) * 100 : 0,
        totalValue: referralValue._sum.closedValue || 0,
      },
      meetings: {
        attended: meetingsAttended,
        attendanceRate: totalMeetings > 0 ? (meetingsAttended / totalMeetings) * 100 : 0,
      },
      oneOnOnes: {
        completed: oneOnOnesCompleted,
      },
    };
  }

  /**
   * Obter dados para gráficos do dashboard
   */
  async getChartData(
    type: 'referrals' | 'meetings' | 'revenue',
    months: number = 6,
  ): Promise<
    Array<{
      month: string;
      value: number;
    }>
  > {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    // Simplified chart data generation
    // In a real implementation, you would aggregate data by month from the database
    const data = [];
    const currentDate = new Date(startDate);

    for (let i = 0; i < months; i++) {
      const monthName = currentDate.toLocaleString('pt-BR', { month: 'short', year: 'numeric' });

      // Placeholder values - should be replaced with actual database queries
      data.push({
        month: monthName,
        value: Math.floor(Math.random() * 100), // Replace with actual data
      });

      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    return data;
  }
}
