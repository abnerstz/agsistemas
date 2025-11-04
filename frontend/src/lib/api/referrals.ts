import { apiClient } from './client';
import { CreateReferralInput, UpdateReferralStatusInput, Referral, ReferralStatus } from '@/types/referral';

export const referralsApi = {
  create: async (data: CreateReferralInput): Promise<Referral> => {
    const response = await apiClient.post<Referral>('/referrals', data);
    return response.data;
  },

  getSent: async (memberId: string, status?: ReferralStatus): Promise<Referral[]> => {
    const response = await apiClient.get<Referral[]>(`/referrals/sent/${memberId}`, {
      params: { status },
    });
    return response.data;
  },

  getReceived: async (memberId: string, status?: ReferralStatus): Promise<Referral[]> => {
    const response = await apiClient.get<Referral[]>(`/referrals/received/${memberId}`, {
      params: { status },
    });
    return response.data;
  },

  getOne: async (id: string): Promise<Referral> => {
    const response = await apiClient.get<Referral>(`/referrals/${id}`);
    return response.data;
  },

  updateStatus: async (id: string, data: UpdateReferralStatusInput): Promise<Referral> => {
    const response = await apiClient.patch<Referral>(`/referrals/${id}/status`, data);
    return response.data;
  },

  getStats: async (memberId?: string) => {
    const response = await apiClient.get('/referrals/stats', {
      params: { memberId },
    });
    return response.data;
  },
};

