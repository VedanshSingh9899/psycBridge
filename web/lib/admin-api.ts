// Typed HTTP client for `/api/v1/admin/*` (strictly decoupled from backend code).
// Uses HttpOnly SameSite=Strict session cookies (`credentials: 'include'`) + double-submit CSRF header.
// Never persists JWTs in localStorage.

import { API_BASE } from '@/lib/api';

const ADMIN_BASE = `${API_BASE.replace(/\/+$/, '')}/admin`;

let memoryCsrfToken: string | null = null;

function readCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split(';')
    .map((p) => p.trim())
    .find((p) => p.startsWith('pb_admin_csrf='));
  return match ? decodeURIComponent(match.slice('pb_admin_csrf='.length)) : null;
}

function getCsrfToken(): string | null {
  return readCsrfCookie() || memoryCsrfToken;
}

export class AdminApiError extends Error {
  status: number;
  code: string;
  missingDocuments?: string[];
  rejectedDocuments?: string[];

  constructor(
    message: string,
    status: number,
    code = 'REQUEST_FAILED',
    extra: { missingDocuments?: string[]; rejectedDocuments?: string[] } = {},
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.missingDocuments = extra.missingDocuments;
    this.rejectedDocuments = extra.rejectedDocuments;
  }
}

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${ADMIN_BASE}/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (!res.ok) return false;
      const payload = await res.json().catch(() => ({}));
      if (payload?.data?.csrfToken) {
        memoryCsrfToken = payload.data.csrfToken;
      }
      return Boolean(payload?.success);
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

async function adminFetch<T>(path: string, opts: RequestInit = {}, retried = false): Promise<T> {
  const method = (opts.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
    ...((opts.headers as Record<string, string>) || {}),
  };

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = getCsrfToken();
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const res = await fetch(`${ADMIN_BASE}${path}`, {
    ...opts,
    method,
    credentials: 'include',
    headers,
  });

  if (res.status === 401 && !retried && path !== '/login' && path !== '/refresh') {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return adminFetch<T>(path, opts, true);
    }
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload?.success === false) {
    const errObj = payload?.error || {};
    throw new AdminApiError(
      errObj.message || `Request failed (${res.status})`,
      res.status,
      errObj.code || 'REQUEST_FAILED',
      {
        missingDocuments: errObj.missingDocuments,
        rejectedDocuments: errObj.rejectedDocuments,
      },
    );
  }
  if (payload?.data?.csrfToken) {
    memoryCsrfToken = payload.data.csrfToken;
  }
  return payload.data as T;
}

export interface AdminUser {
  accountId: string;
  email: string;
  role: 'clinical_reviewer' | 'super_admin';
  status: string;
  lastLoginAt?: string | null;
}

export interface RegistrationSummary {
  total: number;
  pendingReview: number;
  verified: number;
  rejected: number;
  changesRequested: number;
  draft: number;
  emailVerifiedCount: number;
}

export interface RegistrationListItem {
  accountId: string;
  fullLegalName: string;
  email: string | null;
  phoneE164: string | null;
  accountStatus: string;
  emailVerified: boolean;
  emailVerifiedAt: string | null;
  phoneVerified: boolean;
  phoneVerifiedAt: string | null;
  applicationId: string | null;
  temporaryLoginId: string | null;
  category: string | null;
  statutoryGroup: string | null;
  highestQualification: string | null;
  licenseNumber: string | null;
  psvStatus: string | null;
  state: string;
  city: string;
  verificationStage: string;
  isPubliclyListed: boolean;
  storedDocsCount: number;
  approvedDocsCount: number;
  folderName: string;
  submittedAt: string | null;
  verifiedAt: string | null;
  createdAt: string;
}

export interface AdminDocumentItem {
  id: string;
  kind: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256Checksum: string | null;
  storageProvider: string;
  storageBucket: string;
  storageAddress: string | null;
  processingStatus: string;
  processingError: string | null;
  reviewStatus: 'pending' | 'approved' | 'rejected';
  rejectionNote: string | null;
  uploadedAt: string;
  processedAt: string | null;
}

export interface OtpHistoryItem {
  id: string;
  channel: 'email' | 'phone';
  purpose: string;
  maskedTarget: string;
  attempts: number;
  maxAttempts: number;
  status: string;
  deliveryMode: string;
  deliveryProvider: string | null;
  expiresAt: string;
  verifiedAt: string | null;
  createdAt: string;
}

export interface RegistrationDetail {
  accountId: string;
  accountStatus: string;
  applicationId: string | null;
  temporaryLoginId: string | null;
  verificationStage: string;
  isPubliclyListed: boolean;
  folderName: string;
  contact: {
    email: string | null;
    phoneE164: string | null;
    emailVerified: boolean;
    emailVerifiedAt: string | null;
    phoneVerified: boolean;
    phoneVerifiedAt: string | null;
  };
  profile: {
    fullLegalName: string;
    publicAlias: string | null;
    dob: string;
    gender: string;
    state: string;
    city: string;
    linkedinUrl: string | null;
    isStudentIntern: boolean;
    category: string | null;
    customCategory: string | null;
    languages: string[];
    focusAreas: string[];
    therapeuticApproaches: string[];
    consultationMode: string | null;
    sessionFeeInr: number | null;
    optInTalkNow: boolean;
    shortBio: string | null;
    payoutUpi: string | null;
    submittedAt: string | null;
    verifiedAt: string | null;
    createdAt: string;
  };
  credentials: {
    statutoryGroup: string;
    highestQualification: string;
    customQualification: string | null;
    universityName: string;
    qualifyingYear: number;
    degreeMode: string;
    experienceYears: number;
    licenseNumber: string | null;
    stateMedicalCouncil: string | null;
    licenseRegisteredYear: number | null;
    licenseValidUntilYear: number | null;
    supervisorName: string | null;
    supervisorCredential: string | null;
    associationMembership: string | null;
    hasIndemnityInsurance: boolean;
    psvStatus: string;
  } | null;
  addresses: Record<
    string,
    {
      practiceSetting: string;
      clinicName: string | null;
      line1: string | null;
      line2: string | null;
      city: string;
      state: string;
      pincode: string;
      isPublic: boolean;
    }
  >;
  documents: AdminDocumentItem[];
  missingRequiredDocs: string[];
  rejectedDocs: string[];
  consents: {
    id: string;
    consent_type: string;
    policy_version: string;
    accepted: boolean;
    accepted_at: string;
  }[];
  reviews: {
    id: string;
    decision: string;
    applicant_feedback: string | null;
    internal_notes: string | null;
    created_at: string;
  }[];
  otpHistory: OtpHistoryItem[];
  canApprove: boolean;
}

export interface LiveQueueResponse {
  queue_len: number;
  cases: {
    id: string;
    nickname: string;
    lang: string;
    risk: string;
    status: string;
    created_at: string;
  }[];
  online_listeners: string[];
  online_practitioners: string[];
}

export interface AuditLogItem {
  id: string;
  actor_account_id: string | null;
  actor_email: string | null;
  actor_role: string;
  action: string;
  target_type: string;
  target_id: string | null;
  reason: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export const adminApi = {
  async login(email: string, password: string) {
    return adminFetch<{ admin: AdminUser; csrfToken: string }>('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async me() {
    return adminFetch<AdminUser>('/me');
  },

  async logout() {
    const res = await adminFetch<{ loggedOut: boolean }>('/logout', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    memoryCsrfToken = null;
    return res;
  },

  async listRegistrations(params: {
    stage?: string;
    emailVerified?: string;
    q?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const qs = new URLSearchParams();
    if (params.stage && params.stage !== 'all') qs.set('stage', params.stage);
    if (params.emailVerified && params.emailVerified !== 'all') qs.set('emailVerified', params.emailVerified);
    if (params.q && params.q.trim()) qs.set('q', params.q.trim());
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return adminFetch<{
      items: RegistrationListItem[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
      summary: RegistrationSummary;
    }>(`/registrations${suffix}`);
  },

  async getRegistration(accountId: string) {
    return adminFetch<RegistrationDetail>(`/registrations/${encodeURIComponent(accountId)}`);
  },

  async reviewDocument(docId: string, status: 'approved' | 'rejected', rejectionNote?: string) {
    return adminFetch<{
      id: string;
      kind: string;
      reviewStatus: string;
      rejectionNote: string | null;
      emailSent?: boolean;
    }>(
      `/documents/${encodeURIComponent(docId)}/review`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, rejectionNote }),
      },
    );
  },

  async approveAllDocuments(accountId: string) {
    return adminFetch<{
      accountId: string;
      approvedCount: number;
      approvedKinds: string[];
      emailSent: boolean;
    }>(`/registrations/${encodeURIComponent(accountId)}/documents/approve-all`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  async decideRegistration(
    accountId: string,
    payload: {
      decision: 'approve' | 'decline' | 'request_changes' | 'in_review' | 'call_scheduled' | 'suspend';
      applicantFeedback?: string;
      internalNotes?: string;
    },
  ) {
    return adminFetch<{
      accountId: string;
      decision: string;
      accountStatus: string;
      verificationStage: string;
      isPubliclyListed: boolean;
      emailSent?: boolean;
    }>(`/registrations/${encodeURIComponent(accountId)}/decision`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async notifyPractitioner(accountId: string, payload: { subject: string; message: string }) {
    return adminFetch<{ sent: boolean; deliveryMode: string; email: string }>(
      `/registrations/${encodeURIComponent(accountId)}/notify`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  async getQueue() {
    return adminFetch<LiveQueueResponse>('/queue');
  },

  async listAuditLogs(limit = 50) {
    return adminFetch<{ items: AuditLogItem[] }>(`/audit-logs?limit=${encodeURIComponent(String(limit))}`);
  },

  async downloadDocumentBlob(
    docId: string,
    disposition: 'inline' | 'attachment' = 'attachment',
    retried = false,
  ): Promise<{ blob: Blob; contentType: string }> {
    const res = await fetch(
      `${ADMIN_BASE}/documents/${encodeURIComponent(docId)}/download?disposition=${disposition}`,
      { credentials: 'include' },
    );
    if (res.status === 401 && !retried) {
      const refreshed = await tryRefreshSession();
      if (refreshed) {
        return adminApi.downloadDocumentBlob(docId, disposition, true);
      }
    }
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      throw new AdminApiError(
        payload?.error?.message || `Unable to download document (${res.status})`,
        res.status,
        payload?.error?.code || 'DOWNLOAD_FAILED',
      );
    }
    const blob = await res.blob();
    return { blob, contentType: res.headers.get('content-type') || 'application/octet-stream' };
  },
};
