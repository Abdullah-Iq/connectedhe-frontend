export type Role = "AGENT" | "UNIVERSITY" | "SUPER_ADMIN";

export type ApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "DOCUMENTS_REQUIRED"
  | "ACCEPTED"
  | "REJECTED";

export interface AgentProfile {
  id: string;
  agencyName: string;
  country: string | null;
  phone: string | null;
  website: string | null;
  licenseNumber: string | null;
}

export interface UniversityProfile {
  id: string;
  name: string;
  country: string;
  city: string | null;
  website: string | null;
  logoUrl: string | null;
  description: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  organizationName: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: string;
  agentProfile?: AgentProfile | null;
  university?: UniversityProfile | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApplicationStats {
  total: number;
  byStatus: Record<ApplicationStatus, number>;
  totalStudents?: number;
  activePrograms?: number;
}

export interface ApplicationHistoryItem {
  id: string;
  status: ApplicationStatus;
  note: string | null;
  createdAt: string;
  updatedBy: {
    id: string;
    name: string;
    email: string;
    role: Role;
    organizationName: string | null;
  };
}

export interface Program {
  id: string;
  name: string;
  degree: string;
  description: string | null;
  tuitionFee: number | null;
  currency: string;
  duration: string | null;
  intake: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  university: {
    id: string;
    name: string;
    country: string;
    city: string | null;
    logoUrl: string | null;
  };
  _count?: {
    applications: number;
  };
}

export interface StudentSummary {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  nationality: string | null;
  highestEducation: string | null;
  gpa: string | null;
  createdAt: string;
  updatedAt: string;
  _count: {
    applications: number;
  };
  applications: Array<{
    id: string;
    status: ApplicationStatus;
    submittedAt: string;
    university: { name: string };
    program: { name: string };
  }>;
}

export interface StudentApplicationRecord {
  id: string;
  referenceCode: string | null;
  status: ApplicationStatus;
  intake: string | null;
  personalStatement: string | null;
  lastDecisionNote: string | null;
  submittedAt: string;
  updatedAt: string;
  university: {
    id: string;
    name: string;
    country: string;
    city: string | null;
    logoUrl: string | null;
  };
  program: {
    id: string;
    name: string;
    degree: string;
    tuitionFee: number | null;
    currency: string;
    duration: string | null;
    intake: string | null;
  };
  history: ApplicationHistoryItem[];
}

export interface StudentDetail {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  nationality: string | null;
  passportNo: string | null;
  address: string | null;
  highestEducation: string | null;
  gpa: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  agentId: string;
  _count: {
    applications: number;
  };
  applications: StudentApplicationRecord[];
}

export interface ApplicationDetail {
  id: string;
  referenceCode: string | null;
  status: ApplicationStatus;
  intake: string | null;
  personalStatement: string | null;
  lastDecisionNote: string | null;
  submittedAt: string;
  updatedAt: string;
  student: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
    avatarUrl: string | null;
    nationality: string | null;
    passportNo: string | null;
    dateOfBirth: string | null;
    gender: string | null;
    address: string | null;
    highestEducation: string | null;
    gpa: string | null;
  };
  university: {
    id: string;
    name: string;
    country: string;
    city: string | null;
    logoUrl: string | null;
  };
  program: {
    id: string;
    name: string;
    degree: string;
    tuitionFee: number | null;
    currency: string;
    duration: string | null;
    intake: string | null;
  };
  submittedBy: {
    id: string;
    name: string;
    email: string;
    organizationName: string | null;
    avatarUrl: string | null;
    agentProfile: {
      agencyName: string;
      country: string | null;
      phone: string | null;
      website: string | null;
      licenseNumber: string | null;
    } | null;
  };
  history: ApplicationHistoryItem[];
}
