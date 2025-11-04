import { apiClient } from './client';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorName: string;
  isPinned: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnnouncementInput {
  title: string;
  content: string;
  authorName: string;
  isPinned?: boolean;
}

export interface UpdateAnnouncementInput {
  title?: string;
  content?: string;
  authorName?: string;
  isPinned?: boolean;
}

export const announcementsApi = {
  create: async (data: CreateAnnouncementInput): Promise<Announcement> => {
    const response = await apiClient.post<Announcement>('/announcements', data);
    return response.data;
  },

  getAll: async (filters?: { pinned?: boolean }): Promise<Announcement[]> => {
    const response = await apiClient.get<Announcement[]>('/announcements', { params: filters });
    return response.data;
  },

  getRecent: async (): Promise<Announcement[]> => {
    const response = await apiClient.get<Announcement[]>('/announcements/recent');
    return response.data;
  },

  getOne: async (id: string): Promise<Announcement> => {
    const response = await apiClient.get<Announcement>(`/announcements/${id}`);
    return response.data;
  },

  update: async (id: string, data: UpdateAnnouncementInput): Promise<Announcement> => {
    const response = await apiClient.patch<Announcement>(`/announcements/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/announcements/${id}`);
  },

  togglePin: async (id: string): Promise<Announcement> => {
    const response = await apiClient.patch<Announcement>(`/announcements/${id}/toggle-pin`);
    return response.data;
  },
};

