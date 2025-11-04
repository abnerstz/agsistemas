import { apiClient } from './client';

export interface Subscription {
  id: string;
  memberId: string;
  monthYear: string;
  amount: number;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  member?: {
    id: string;
    fullName: string;
    email: string;
  };
  payment?: Payment;
}

export interface Payment {
  id: string;
  subscriptionId: string;
  amount: number;
  paidAt?: string;
  status: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  paymentMethod?: string;
  transactionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubscriptionInput {
  memberId: string;
  monthYear: string; // YYYY-MM
  amount: number;
  dueDate: string;
}

export interface CreatePaymentInput {
  subscriptionId: string;
  amount: number;
  paidAt?: string;
  status?: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  paymentMethod?: string;
  transactionId?: string;
}

export interface UpdatePaymentStatusInput {
  status: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  paidAt?: string;
  transactionId?: string;
}

export interface FinancialReport {
  totalSubscriptions: number;
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  revenue: number;
}

export interface MemberPaymentHistory {
  subscription: Subscription;
  payment: Payment | null;
}

export const financesApi = {
  // Subscriptions
  createSubscription: async (data: CreateSubscriptionInput): Promise<Subscription> => {
    const response = await apiClient.post<Subscription>('/finances/subscriptions', data);
    return response.data;
  },

  getAllSubscriptions: async (filters?: {
    memberId?: string;
    monthYear?: string;
    unpaid?: boolean;
  }): Promise<Subscription[]> => {
    const response = await apiClient.get<Subscription[]>('/finances/subscriptions', {
      params: filters,
    });
    return response.data;
  },

  getSubscription: async (id: string): Promise<Subscription> => {
    const response = await apiClient.get<Subscription>(`/finances/subscriptions/${id}`);
    return response.data;
  },

  deleteSubscription: async (id: string): Promise<void> => {
    await apiClient.delete(`/finances/subscriptions/${id}`);
  },

  // Payments
  createPayment: async (data: CreatePaymentInput): Promise<Payment> => {
    const response = await apiClient.post<Payment>('/finances/payments', data);
    return response.data;
  },

  getAllPayments: async (filters?: { status?: string }): Promise<Payment[]> => {
    const response = await apiClient.get<Payment[]>('/finances/payments', { params: filters });
    return response.data;
  },

  getPayment: async (id: string): Promise<Payment> => {
    const response = await apiClient.get<Payment>(`/finances/payments/${id}`);
    return response.data;
  },

  updatePaymentStatus: async (
    id: string,
    data: UpdatePaymentStatusInput,
  ): Promise<Payment> => {
    const response = await apiClient.patch<Payment>(`/finances/payments/${id}/status`, data);
    return response.data;
  },

  // Reports
  getFinancialReport: async (): Promise<FinancialReport> => {
    const response = await apiClient.get<FinancialReport>('/finances/reports/general');
    return response.data;
  },

  getMemberPaymentHistory: async (memberId: string): Promise<MemberPaymentHistory[]> => {
    const response = await apiClient.get<MemberPaymentHistory[]>(
      `/finances/reports/member/${memberId}`,
    );
    return response.data;
  },
};

