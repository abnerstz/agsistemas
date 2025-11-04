export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

export interface Member {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  businessArea: string;
  jobTitle: string;
  status: MemberStatus;
  photoUrl: string | null;
  joinedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemberWithStats extends Member {
  stats: {
    referralsSent: number;
    referralsReceived: number;
    meetingsAttended: number;
  };
}

export interface CreateMemberInput {
  invitationToken: string;
  fullName: string;
  email: string;
  phone: string;
  birthDate?: string;
  cpf?: string;
  companyName: string;
  businessArea: string;
  jobTitle: string;
  companyDescription?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  linkedin?: string;
  instagram?: string;
  facebook?: string;
  photoUrl?: string;
}

