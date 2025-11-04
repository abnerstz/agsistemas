export enum IntentionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface Intention {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  businessArea: string;
  companyName: string | null;
  description: string | null;
  status: IntentionStatus;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
}

export interface CreateIntentionInput {
  fullName: string;
  email: string;
  phone: string;
  businessArea: string;
  companyName?: string;
  description?: string;
}

export interface UpdateIntentionInput {
  status: IntentionStatus;
  reviewedBy?: string;
}

export interface IntentionsListResponse {
  data: Intention[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

