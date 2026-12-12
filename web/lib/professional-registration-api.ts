// ============================================================================
// Live Decoupled Client for `/api/v1/professionals/*`
// ============================================================================
// Communicates strictly over HTTP with HttpOnly SameSite=Strict session cookies
// (`credentials: 'include'`) and double-submit `X-CSRF-Token`. Zero demo stubs,
// zero localStorage token persistence.
// ============================================================================

import { API_BASE } from './api'

const PRO_BASE = `${API_BASE.replace(/\/+$/, '')}/professionals`

let memoryCsrfToken: string | null = null

function readCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie
    .split(';')
    .map((p) => p.trim())
    .find((p) => p.startsWith('pb_csrf='))
  return match ? decodeURIComponent(match.slice('pb_csrf='.length)) : null
}

function getCsrfToken(): string | null {
  return readCsrfCookie() || memoryCsrfToken
}

export class ProApiError extends Error {
  status: number
  code: string
  fields?: Record<string, string>
  attemptsRemaining?: number
  retryAfterSec?: number
  missingDocuments?: string[]

  constructor(
    message: string,
    status: number,
    code = 'REQUEST_FAILED',
    extra: {
      fields?: Record<string, string>
      attemptsRemaining?: number
      retryAfterSec?: number
      missingDocuments?: string[]
    } = {},
  ) {
    super(message)
    this.status = status
    this.code = code
    this.fields = extra.fields
    this.attemptsRemaining = extra.attemptsRemaining
    this.retryAfterSec = extra.retryAfterSec
    this.missingDocuments = extra.missingDocuments
  }
}

async function proFetch<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const method = (opts.method || 'GET').toUpperCase()
  const isFormData = typeof FormData !== 'undefined' && opts.body instanceof FormData
  const headers: Record<string, string> = {
    ...(!isFormData && opts.body ? { 'Content-Type': 'application/json' } : {}),
    ...((opts.headers as Record<string, string>) || {}),
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = getCsrfToken()
    if (csrf) headers['X-CSRF-Token'] = csrf
  }

  const res = await fetch(`${PRO_BASE}${path}`, {
    ...opts,
    method,
    credentials: 'include',
    headers,
  })

  const payload = await res.json().catch(() => ({}))
  if (!res.ok || payload?.success === false) {
    const errObj = payload?.error || {}
    let msg = errObj.message || `Request failed (${res.status})`
    if (errObj.fields && typeof errObj.fields === 'object') {
      const firstFieldErr = Object.values(errObj.fields)[0]
      if (typeof firstFieldErr === 'string' && firstFieldErr) {
        msg = `${msg} ${firstFieldErr}`
      }
    }
    if (typeof errObj.attemptsRemaining === 'number') {
      msg = `${msg} (${errObj.attemptsRemaining} attempt(s) remaining)`
    }
    throw new ProApiError(msg, res.status, errObj.code || 'REQUEST_FAILED', {
      fields: errObj.fields,
      attemptsRemaining: errObj.attemptsRemaining,
      retryAfterSec: errObj.retryAfterSec,
      missingDocuments: errObj.missingDocuments,
    })
  }

  if (payload?.data?.csrfToken) {
    memoryCsrfToken = payload.data.csrfToken
  }
  return payload.data as T
}

export type StatutoryGroup = 'NMC' | 'RCI' | 'NCAHP_OR_ALLIED' | 'STUDENT_SUPERVISED'

export type DocKind =
  | 'govt_id'
  | 'degree'
  | 'license'
  | 'signature'
  | 'clinic_proof'
  | 'supporting_doc'

export interface UploadedDocMeta {
  id?: string
  kind: DocKind
  name: string
  size: number
  mimeType: string
  remoteKey?: string
  sha256Preview?: string
  processingStatus?: string
}

export interface ProfessionalPersonalStep {
  fullName: string
  dob: string
  gender: string
  state: string
  city: string
  email: string
  phone?: string
  publicAlias?: string
  geoCoords?: string
  linkedinOrProfileUrl?: string
}

export interface ProfessionalVerificationState {
  phoneVerified: boolean
  emailVerified: boolean
}

export interface ProfessionalPracticeStep {
  isStudent: boolean
  category: string
  otherCategory?: string
  qualification: string
  otherQualification?: string
  university: string
  qualifyingYear: string
  degreeMode: 'regular' | 'distance_or_part_time'
  experienceYears: number
  languages: string[]
  focusAreas: string[]
  modality: 'online_chat_audio' | 'online_video' | 'in_person' | 'hybrid'
  sessionFeeInr: number
  statutoryGroup: StatutoryGroup
  licenseNo?: string
  stateMedicalCouncil?: string
  licenseYear?: string
  licenseValidUntil?: string
  supervisorName?: string
  supervisorCredential?: string
  therapeuticApproaches: string[]
  optInTalkNowFreeQueue: boolean
  associationMembership?: string
  hasIndemnityInsurance: boolean
  indemnityPolicyNo?: string
  shortBio?: string
}

export interface AddressBlock {
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
}

export interface ProfessionalAddressStep {
  practiceSetting: 'online_home' | 'private_clinic' | 'hospital_opd' | 'institution_ngo'
  sameAsResidential: boolean
  residentialAddress: AddressBlock
  clinicName?: string
  practiceAddress?: AddressBlock
  payoutUpiOrBankNote?: string
}

export interface ProfessionalComplianceStep {
  documents: Record<DocKind, UploadedDocMeta | null>
  acceptedGoodStandingNoSanctions: boolean
  acceptedIndianTelehealthAndDpdp: boolean
}

export interface ProfessionalRegistrationPayload {
  personal: ProfessionalPersonalStep
  verification: ProfessionalVerificationState
  practice: ProfessionalPracticeStep
  addresses: ProfessionalAddressStep
  compliance: ProfessionalComplianceStep
}

export interface ProfessionalApplicationReceipt {
  applicationId: string
  provisionalWorkspaceId: string
  temporaryLoginId: string
  status: 'PROVISIONAL_PENDING_AUDIT'
  verificationStage: string
  submittedAtIso: string
  estimatedSlaHours: string
  statutoryLookupQueue: StatutoryGroup
  emailVerified: boolean
  phoneVerified: boolean
  loginHint?: string
}

export interface PractitionerMeResponse {
  accountId: string
  role: string
  accountStatus: 'pending' | 'provisional' | 'active' | 'suspended' | 'deactivated'
  temporaryLoginId: string | null
  provisionalWorkspaceId: string | null
  applicationId: string | null
  verificationStage:
    | 'draft'
    | 'submitted'
    | 'in_review'
    | 'onboarding_call'
    | 'verified'
    | 'changes_requested'
    | 'rejected'
    | 'expired_license'
  isPubliclyListed: boolean
  availabilityMode: string
  contact: {
    maskedEmail: string | null
    maskedPhone: string | null
    emailVerified: boolean
    phoneVerified: boolean
  }
  profile: {
    fullLegalName: string
    publicAlias: string | null
    dob: string
    gender: string
    state: string
    city: string
    linkedinUrl: string | null
    isStudentIntern: boolean
    category: string | null
    customCategory: string | null
    languages: string[]
    focusAreas: string[]
    therapeuticApproaches: string[]
    consultationMode: string | null
    sessionFeeInr: number | null
    optInTalkNow: boolean
    shortBio: string | null
    maskedPayoutUpi: string | null
    payoutVerified: boolean
    submittedAt: string | null
    verifiedAt: string | null
  }
  credentials: {
    statutoryGroup: StatutoryGroup
    highestQualification: string
    universityName: string
    qualifyingYear: number
    degreeMode: string
    experienceYears: number
    licenseNumber: string | null
    stateMedicalCouncil: string | null
    psvStatus: string
  } | null
  documents: {
    id: string
    kind: DocKind
    originalFilename: string
    mimeType: string
    sizeBytes: number
    storageAddress: string | null
    processingStatus: string
    reviewStatus: string
    rejectionNote: string | null
  }[]
  reviews: {
    id: string
    decision: string
    applicant_feedback: string | null
    created_at: string
  }[]
  capabilities: {
    unlocked: string[]
    locked: string[]
  }
}

export function resolveStatutoryRequirement(category: string, isStudent: boolean): {
  group: StatutoryGroup
  licenseRequired: boolean
  councilLabel: string
  numberLabel: string
  numberPlaceholder: string
  registryHint: string
} {
  if (isStudent) {
    return {
      group: 'STUDENT_SUPERVISED',
      licenseRequired: false,
      councilLabel: 'Supervised Academic / Clinical Internship',
      numberLabel: 'Student Roll / Provisional Enrolment ID (Optional)',
      numberPlaceholder: 'e.g. Institutional internship ID (if issued)',
      registryHint:
        'Independent council license is not required for interns, but a licensed clinical supervisor is mandatory.',
    }
  }

  if (category === 'Psychiatrist (MD / DNB / DPM)') {
    return {
      group: 'NMC',
      licenseRequired: true,
      councilLabel: 'National Medical Commission (NMC) / State Medical Council',
      numberLabel: 'SMC / NMC Medical Registration Number *',
      numberPlaceholder: 'e.g. KMC-84920 or DMC/R/14923',
      registryHint:
        'Mandatory under NMC & Telemedicine Practice Guidelines. Verified against Indian Medical Register (IMR) & State Council.',
    }
  }

  if (category === 'Clinical Psychologist' || category === 'Rehabilitation Psychologist') {
    return {
      group: 'RCI',
      licenseRequired: true,
      councilLabel: 'Rehabilitation Council of India (RCI)',
      numberLabel: 'RCI Central Rehabilitation Register (CRR) Number *',
      numberPlaceholder: 'e.g. A58921',
      registryHint:
        'Mandatory under RCI Act, 1992 to use the title Clinical / Rehabilitation Psychologist. Verified on rehabcouncil.nic.in.',
    }
  }

  return {
    group: 'NCAHP_OR_ALLIED',
    licenseRequired: false,
    councilLabel: 'NCAHP / Allied & Healthcare Council / UGC University Check',
    numberLabel: 'NCAHP UID / State Allied Council / Association ID (Optional)',
    numberPlaceholder: 'e.g. NCAHP UID or IACP / BPA ID (leave blank if not yet issued)',
    registryHint:
      'Optional while State Allied & Healthcare Councils roll out (NCAHP Act 2021). Verification uses UGC-accredited regular PG degree check.',
  }
}

export const professionalRegistrationApi = {
  /**
   * Step 1: Save or resume practitioner draft in PostgreSQL (`accounts` + `practitioner_profiles`)
   */
  async checkAndSavePersonalStep(personal: ProfessionalPersonalStep): Promise<{
    draftId: string
    resumed: boolean
    verification: ProfessionalVerificationState
    folderPreview: string
    maskedPhone: string | null
    maskedEmail: string | null
  }> {
    return proFetch('/register/personal', {
      method: 'POST',
      body: JSON.stringify({
        fullName: personal.fullName,
        dob: personal.dob,
        gender: personal.gender,
        state: personal.state,
        city: personal.city,
        email: personal.email,
        phone: personal.phone || undefined,
        publicAlias: personal.publicAlias || undefined,
        geoCoords: personal.geoCoords || undefined,
        linkedinOrProfileUrl: personal.linkedinOrProfileUrl || undefined,
      }),
    })
  },

  /**
   * Read current draft status (also picks up email verification if user clicked the email link)
   */
  async getDraft(): Promise<{
    draftId: string
    verificationStage: string
    verification: ProfessionalVerificationState
    documents: {
      id: string
      kind: DocKind
      originalFilename: string
      sizeBytes: number
      mimeType: string
      storageAddress: string | null
      sha256Checksum: string | null
      processingStatus: string
    }[]
  }> {
    return proFetch('/register/draft')
  },

  /**
   * Step 2A: Dispatch real 6-digit OTP via Gmail SMTP (email) or configured SMS provider (phone)
   */
  async sendOtp(params: {
    channel: 'phone' | 'email'
    email?: string
    phone?: string
  }): Promise<{
    channel: 'phone' | 'email'
    maskedTarget: string
    expiresInSec: number
    resendAfterSec: number
    deliveryMode: string
    provider: string
    verificationLinkSent?: boolean
    note?: string
  }> {
    return proFetch('/otp/send', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  },

  /**
   * Step 2B: Verify 6-digit OTP against Redis + PostgreSQL `otp_verifications`
   */
  async verifyOtp(params: {
    channel: 'phone' | 'email'
    code: string
  }): Promise<{
    verified: boolean
    channel: 'phone' | 'email'
    verification: ProfessionalVerificationState
  }> {
    return proFetch('/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ channel: params.channel, code: params.code }),
    })
  },

  /**
   * Step 3: Validate statutory license format & uniqueness in PostgreSQL
   */
  async precheckCouncilLicense(params: {
    statutoryGroup: StatutoryGroup
    licenseNo: string
    stateMedicalCouncil?: string
    category?: string
    isStudent?: boolean
  }): Promise<{ formatValid: boolean; available: boolean; statusNote: string }> {
    return proFetch('/verify-license-precheck', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  },

  /**
   * Step 5A: Upload real KYC document via multipart -> magic-byte check -> worker rename -> local vault
   */
  async uploadDocument(kind: DocKind, file: File): Promise<UploadedDocMeta> {
    const form = new FormData()
    form.append('docKind', kind)
    form.append('file', file)
    const data = await proFetch<{
      workerMode: string
      document: {
        id: string
        kind: DocKind
        originalFilename: string
        mimeType: string
        sizeBytes: number
        sha256Checksum: string | null
        storageAddress: string | null
        processingStatus: string
      }
    }>('/documents/upload', {
      method: 'POST',
      body: form,
    })

    const doc = data.document
    return {
      id: doc.id,
      kind: doc.kind,
      name: doc.originalFilename || file.name,
      size: doc.sizeBytes || file.size,
      mimeType: doc.mimeType || file.type,
      remoteKey: doc.storageAddress || undefined,
      sha256Preview: doc.sha256Checksum ? doc.sha256Checksum.slice(0, 12) : undefined,
      processingStatus: doc.processingStatus,
    }
  },

  /**
   * Delete an uploaded KYC document from PostgreSQL and local vault folder
   */
  async deleteDocument(docId: string): Promise<{ deleted: boolean; id: string }> {
    return proFetch(`/documents/${encodeURIComponent(docId)}`, {
      method: 'DELETE',
    })
  },

  /**
   * Step 5B: Atomically submit verified application -> saves in PostgreSQL, issues Temporary Login ID
   */
  async submitApplication(payload: ProfessionalRegistrationPayload): Promise<ProfessionalApplicationReceipt> {
    return proFetch('/register/submit', {
      method: 'POST',
      body: JSON.stringify({
        personal: payload.personal,
        practice: payload.practice,
        addresses: payload.addresses,
        compliance: {
          acceptedGoodStandingNoSanctions: payload.compliance.acceptedGoodStandingNoSanctions,
          acceptedIndianTelehealthAndDpdp: payload.compliance.acceptedIndianTelehealthAndDpdp,
        },
      }),
    })
  },

  /**
   * Sign in with Temporary Login ID (PB-PROV-XXXXXX), Email, or Mobile -> sends real OTP
   */
  async sendLoginOtp(params: {
    identifier: string
    channel?: 'email' | 'phone'
  }): Promise<{
    channel: 'email' | 'phone'
    maskedTarget: string
    expiresInSec: number
    resendAfterSec: number
    deliveryMode: string
    provider: string
    temporaryLoginId: string | null
    verificationStage: string
    note?: string
  }> {
    return proFetch('/login/send-otp', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  },

  /**
   * Verify sign-in OTP -> sets HttpOnly practitioner session cookies
   */
  async verifyLoginOtp(params: {
    identifier: string
    code: string
    channel?: 'email' | 'phone'
  }): Promise<{
    user: {
      accountId: string
      fullLegalName: string
      accountStatus: string
      temporaryLoginId: string | null
      verificationStage: string
    }
  }> {
    return proFetch('/login/verify-otp', {
      method: 'POST',
      body: JSON.stringify(params),
    })
  },

  /**
   * Fetch authenticated practitioner profile, verification status & capabilities
   */
  async getMe(): Promise<PractitionerMeResponse> {
    return proFetch('/me')
  },

  /**
   * Sign out & revoke active practitioner session
   */
  async logout(): Promise<{ loggedOut: boolean }> {
    const res = await proFetch<{ loggedOut: boolean }>('/logout', {
      method: 'POST',
      body: JSON.stringify({}),
    })
    memoryCsrfToken = null
    return res
  },
}
