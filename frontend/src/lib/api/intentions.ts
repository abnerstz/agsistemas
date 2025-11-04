import { apiClient } from './client';
import { CreateIntentionInput, UpdateIntentionInput, IntentionsListResponse, Intention, IntentionStatus } from '@/types/intention';

export const intentionsApi = {
  create: async (data: CreateIntentionInput): Promise<Intention> => {
    const response = await apiClient.post<Intention>('/intentions', data);
    return response.data;
  },

  getAll: async (params?: {
    status?: IntentionStatus;
    page?: number;
    limit?: number;
  }): Promise<IntentionsListResponse> => {
    const response = await apiClient.get<IntentionsListResponse>('/intentions', { params });
    return response.data;
  },

  getOne: async (id: string): Promise<Intention> => {
    const response = await apiClient.get<Intention>(`/intentions/${id}`);
    return response.data;
  },

  updateStatus: async (id: string, data: UpdateIntentionInput): Promise<Intention> => {
    const response = await apiClient.patch<Intention>(`/intentions/${id}`, data);
    return response.data;
  },
};

