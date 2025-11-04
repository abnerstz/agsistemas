import { apiClient } from './client';
import { CreateMemberInput, Member, MemberWithStats, MemberStatus } from '@/types/member';

export const membersApi = {
  create: async (data: CreateMemberInput): Promise<Member> => {
    const response = await apiClient.post<Member>('/members', data);
    return response.data;
  },

  getAll: async (params?: {
    status?: MemberStatus;
    businessArea?: string;
    search?: string;
  }): Promise<Member[]> => {
    const response = await apiClient.get<Member[]>('/members', { params });
    return response.data;
  },

  getOne: async (id: string): Promise<MemberWithStats> => {
    const response = await apiClient.get<MemberWithStats>(`/members/${id}`);
    return response.data;
  },
};

