import { apiClient } from './client';

export interface AdminStats {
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
}

export interface MemberMetrics {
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
}

export interface ChartData {
  month: string;
  value: number;
}

export const dashboardApi = {
  getAdminStats: async (): Promise<AdminStats> => {
    const response = await apiClient.get<AdminStats>('/dashboard/admin/stats');
    return response.data;
  },

  getMemberMetrics: async (
    memberId: string,
    period?: '7d' | '30d' | '90d' | '1y',
  ): Promise<MemberMetrics> => {
    const response = await apiClient.get<MemberMetrics>(`/dashboard/member/${memberId}/metrics`, {
      params: { period },
    });
    return response.data;
  },

  getChartData: async (
    type: 'referrals' | 'meetings' | 'revenue',
    months?: number,
  ): Promise<ChartData[]> => {
    const response = await apiClient.get<ChartData[]>(`/dashboard/charts/${type}`, {
      params: { months },
    });
    return response.data;
  },
};

