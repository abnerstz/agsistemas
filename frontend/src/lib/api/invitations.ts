import { apiClient } from './client';

export interface ValidateTokenResponse {
  valid: boolean;
  email: string;
  intention: {
    fullName: string;
    businessArea: string;
  };
  expiresAt: string;
}

export const invitationsApi = {
  validateToken: async (token: string): Promise<ValidateTokenResponse> => {
    const response = await apiClient.get<ValidateTokenResponse>(`/invitations/validate/${token}`);
    return response.data;
  },

  create: async (data: { intentionId: string; expiresInDays?: number }) => {
    const response = await apiClient.post('/invitations', data);
    return response.data;
  },
};

