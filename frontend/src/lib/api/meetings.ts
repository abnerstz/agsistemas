import { apiClient } from './client';

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  date: string;
  location?: string;
  isVirtual: boolean;
  meetingUrl?: string;
  createdAt: string;
  updatedAt: string;
  attendances?: Attendance[];
}

export interface Attendance {
  id: string;
  meetingId: string;
  memberId: string;
  isPresent: boolean;
  isSubstitute: boolean;
  notes?: string;
  checkedInAt: string;
  member?: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface CreateMeetingInput {
  title: string;
  description?: string;
  date: string;
  location?: string;
  isVirtual?: boolean;
  meetingUrl?: string;
}

export interface UpdateMeetingInput {
  title?: string;
  description?: string;
  date?: string;
  location?: string;
  isVirtual?: boolean;
  meetingUrl?: string;
}

export interface CreateAttendanceInput {
  meetingId: string;
  memberId: string;
  isPresent?: boolean;
  isSubstitute?: boolean;
  notes?: string;
}

export interface MemberStats {
  totalMeetings: number;
  attended: number;
  attendanceRate: number;
}

export const meetingsApi = {
  create: async (data: CreateMeetingInput): Promise<Meeting> => {
    const response = await apiClient.post<Meeting>('/meetings', data);
    return response.data;
  },

  getAll: async (filters?: { upcoming?: boolean; past?: boolean }): Promise<Meeting[]> => {
    const response = await apiClient.get<Meeting[]>('/meetings', { params: filters });
    return response.data;
  },

  getOne: async (id: string): Promise<Meeting> => {
    const response = await apiClient.get<Meeting>(`/meetings/${id}`);
    return response.data;
  },

  update: async (id: string, data: UpdateMeetingInput): Promise<Meeting> => {
    const response = await apiClient.patch<Meeting>(`/meetings/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/meetings/${id}`);
  },

  checkIn: async (data: CreateAttendanceInput): Promise<Attendance> => {
    const response = await apiClient.post<Attendance>('/meetings/check-in', data);
    return response.data;
  },

  getMemberStats: async (memberId: string): Promise<MemberStats> => {
    const response = await apiClient.get<MemberStats>(`/meetings/stats/${memberId}`);
    return response.data;
  },
};

