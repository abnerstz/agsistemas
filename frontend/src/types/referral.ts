export enum ReferralStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  CLOSED_WON = 'CLOSED_WON',
  CLOSED_LOST = 'CLOSED_LOST',
}

export interface MemberSummary {
  id: string;
  fullName: string;
  businessArea: string;
  companyName: string;
}

export interface Referral {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  fromMember: MemberSummary;
  toMember: MemberSummary;
  clientName: string;
  clientContact: string | null;
  businessDescription: string;
  estimatedValue: number | null;
  status: ReferralStatus;
  notes: string | null;
  closedValue: number | null;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
}

export interface CreateReferralInput {
  fromMemberId: string;
  toMemberId: string;
  clientName: string;
  clientContact?: string;
  businessDescription: string;
  estimatedValue?: number;
}

export interface UpdateReferralStatusInput {
  status: ReferralStatus;
  notes?: string;
  closedValue?: number;
}

