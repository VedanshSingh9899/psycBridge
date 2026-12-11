// ============================================================================
// Professional Registration Service & Backend API Placeholders
// ============================================================================
// NOTE: Phase 1 backend (`backend/src`) only implements anonymous Seeker/Listener
// "Talk Now" routes. All functions below persist locally in `localStorage` for
// interactive frontend preview and include exact placeholder blocks showing
// where to wire real backend endpoints in Phase 2.
// ============================================================================

import { API_BASE } from './api'

export type StatutoryGroup = 'NMC' | 'RCI' | 'NCAHP_OR_ALLIED' | 'STUDENT_SUPERVISED'

export type DocKind =
  | 'govt_id'
  | 'degree'
  | 'license'
  | 'signature'
  | 'clinic_proof'
  | 'supporting_doc'

export interface UploadedDocMeta {
  kind: DocKind
  name: string
  size: number
  mimeType: string
  /** Populated once backend pre-signed upload is implemented */
  remoteKey?: string
  sha256Preview?: string
}

export interface ProfessionalPersonalStep {
  // REQUIRED
  fullName: string
  dob: string
  gender: string
  state: string
  city: string
  email: string
  phone: string
  // OPTIONAL
  publicAlias?: string
  geoCoords?: string
  linkedinOrProfileUrl?: string
}

export interface ProfessionalVerificationState {
  // REQUIRED: Mobile OTP verification
  phoneVerified: boolean
  // OPTIONAL: Work email OTP verification (can also be completed post-onboarding)
  emailVerified: boolean
}

export interface ProfessionalPracticeStep {
  // REQUIRED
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

  // CONDITIONALLY REQUIRED BY STATUTORY GROUP
  // - NMC (Psychiatrist): licenseNo + stateMedicalCouncil + licenseYear REQUIRED
  // - RCI (Clinical / Rehab Psychologist): licenseNo (CRR No.) + licenseValidUntil REQUIRED
  // - NCAHP / Allied Counselor: licenseNo (NCAHP UID) OPTIONAL
  // - Student / Intern: college/university + supervisorName + supervisorCredential REQUIRED
  statutoryGroup: StatutoryGroup
  licenseNo?: string
  stateMedicalCouncil?: string
  licenseYear?: string
  licenseValidUntil?: string
  supervisorName?: string
  supervisorCredential?: string

  // OPTIONAL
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
  // REQUIRED
  practiceSetting: 'online_home' | 'private_clinic' | 'hospital_opd' | 'institution_ngo'
  sameAsResidential: boolean
  residentialAddress: AddressBlock

  // CONDITIONALLY REQUIRED (Required if in_person/hybrid & !sameAsResidential; Optional otherwise)
  clinicName?: string
  practiceAddress?: AddressBlock

  // OPTIONAL (Payouts unlock only after credential audit clears)
  payoutUpiOrBankNote?: string
}

export interface ProfessionalComplianceStep {
  // REQUIRED DOCUMENTS: govt_id, degree, signature (+ license if NMC or RCI)
  // OPTIONAL DOCUMENTS: license (if NCAHP/Student), clinic_proof, supporting_doc
  documents: Record<DocKind, UploadedDocMeta | null>

  // REQUIRED LEGAL DECLARATIONS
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
  status: 'PROVISIONAL_PENDING_AUDIT'
  submittedAtIso: string
  estimatedSlaHours: string
  statutoryLookupQueue: StatutoryGroup
}

/**
 * Single source of truth for India's mental health regulatory split:
 * - Psychiatrist -> NMC / State Medical Council (IMR/NMR) -> Mandatory License
 * - Clinical / Rehabilitation Psychologist -> RCI (CRR No.) -> Mandatory License
 * - Counselling / Applied / Allied Therapist -> NCAHP / University Degree -> Optional UID during rollout
 * - Student / Supervised Intern -> Exempt from independent license, requires Supervisor details
 */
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
      registryHint: 'Independent council license is not required for interns, but a licensed clinical supervisor is mandatory.',
    }
  }

  if (category === 'Psychiatrist (MD / DNB / DPM)') {
    return {
      group: 'NMC',
      licenseRequired: true,
      councilLabel: 'National Medical Commission (NMC) / State Medical Council',
      numberLabel: 'SMC / NMC Medical Registration Number *',
      numberPlaceholder: 'e.g. KMC-84920 or DMC/R/14923',
      registryHint: 'Mandatory under NMC & Telemedicine Practice Guidelines. Verified against Indian Medical Register (IMR) & State Council.',
    }
  }

  if (
    category === 'Clinical Psychologist' ||
    category === 'Rehabilitation Psychologist'
  ) {
    return {
      group: 'RCI',
      licenseRequired: true,
      councilLabel: 'Rehabilitation Council of India (RCI)',
      numberLabel: 'RCI Central Rehabilitation Register (CRR) Number *',
      numberPlaceholder: 'e.g. A58921',
      registryHint: 'Mandatory under RCI Act, 1992 to use the title Clinical / Rehabilitation Psychologist. Verified on rehabcouncil.nic.in.',
    }
  }

  return {
    group: 'NCAHP_OR_ALLIED',
    licenseRequired: false,
    councilLabel: 'NCAHP / Allied & Healthcare Council / UGC University Check',
    numberLabel: 'NCAHP UID / State Allied Council / Association ID (Optional)',
    numberPlaceholder: 'e.g. NCAHP UID or IACP / BPA ID (leave blank if not yet issued)',
    registryHint: 'Optional while State Allied & Healthcare Councils roll out (NCAHP Act 2021). Verification uses UGC-accredited regular PG degree check.',
  }
}

const DRAFT_STORAGE_KEY = 'pb_pro_registration_draft_v2'
const SUBMITTED_STORAGE_KEY = 'pb_pro_registration_submitted_v2'

export const professionalRegistrationApi = {
  /**
   * Step 1: Check duplicate email/phone & create provisional draft record
   */
  async checkAndSavePersonalStep(personal: ProfessionalPersonalStep): Promise<{ draftId: string }> {
    // ========================================================================
    // TODO: [BACKEND API - ADD THIS FUNCTIONALITY HERE]
    // Endpoint : POST `${API_BASE}/professionals/register/personal`
    // Payload  : ProfessionalPersonalStep
    // Actions  :
    //   1. Validate E.164 phone (+91XXXXXXXXXX), email syntax, and age >= 18.
    //   2. Check `professionals` PostgreSQL table for duplicate phone/email.
    //   3. Upsert draft onboarding row (`status = 'DRAFT'`) and return `draftId`.
    // Example  :
    //   const res = await fetch(`${API_BASE}/professionals/register/personal`, {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(personal),
    //   })
    //   if (!res.ok) throw new Error((await res.json()).message)
    //   return await res.json()
    // ========================================================================
    void API_BASE
    if (typeof window !== 'undefined') {
      const existing = JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY) || '{}')
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ ...existing, personal }))
    }
    return { draftId: 'draft-local-' + personal.phone.slice(-4) }
  },

  /**
   * Step 2A: Dispatch 6-digit OTP via SMS / WhatsApp or Work Email
   */
  async sendOtp(params: { channel: 'phone' | 'email'; target: string }): Promise<{ expiresInSec: number }> {
    // ========================================================================
    // TODO: [BACKEND API - ADD THIS FUNCTIONALITY HERE]
    // Endpoint : POST `${API_BASE}/professionals/otp/send`
    // Payload  : { channel: 'phone' | 'email', target: string }
    // Actions  :
    //   1. Rate-limit by IP + target in Redis (`pb:ratelimit:otp:{target}`, max 5/hr).
    //   2. Generate 6-digit CSPRNG OTP, hash with HMAC-SHA256, store in Redis
    //      key `pb:otp:pro:{channel}:{target}` with 600s TTL.
    //   3. Dispatch SMS/WhatsApp (MSG91 / Twilio) or Email (SES / Postmark).
    // ========================================================================
    void params
    return { expiresInSec: 600 }
  },

  /**
   * Step 2B: Verify 6-digit OTP and mark channel verified
   */
  async verifyOtp(params: {
    channel: 'phone' | 'email'
    target: string
    code: string
    expectedDemoCode: string
  }): Promise<{ verified: boolean; verificationToken: string }> {
    // ========================================================================
    // TODO: [BACKEND API - ADD THIS FUNCTIONALITY HERE]
    // Endpoint : POST `${API_BASE}/professionals/otp/verify`
    // Payload  : { channel, target, code }
    // Actions  :
    //   1. Compare HMAC hash against Redis `pb:otp:pro:{channel}:{target}`.
    //   2. Increment attempt counter (invalidate after 5 wrong attempts).
    //   3. Mark `phone_verified_at` or `email_verified_at` in PostgreSQL and
    //      issue short-lived onboarding JWT (`verificationToken`).
    // ========================================================================
    if (params.code !== params.expectedDemoCode) {
      throw new Error(`Invalid OTP. Demo code is ${params.expectedDemoCode}.`)
    }
    return { verified: true, verificationToken: 'demo-verified-token' }
  },

  /**
   * Step 3: Optional live/queued lookup against NMC IMR / RCI CRR / NCAHP registry
   */
  async precheckCouncilLicense(params: {
    statutoryGroup: StatutoryGroup
    licenseNo: string
    stateMedicalCouncil?: string
    fullName: string
  }): Promise<{ formatValid: boolean; statusNote: string }> {
    // ========================================================================
    // TODO: [BACKEND API - ADD THIS FUNCTIONALITY HERE]
    // Endpoint : POST `${API_BASE}/professionals/verify-license-precheck`
    // Payload  : { statutoryGroup, licenseNo, stateMedicalCouncil, fullName }
    // Actions  :
    //   1. Check uniqueness of `(statutory_group, license_no, smc)` in DB so
    //      no two accounts claim the same RCI CRR or SMC registration number.
    //   2. If NMC: queue/query NMC Indian Medical Register (IMR/NMR) API/scraper
    //      matching `(registration_no, state_medical_council, doctor_name)`.
    //   3. If RCI: queue/query RCI Central Rehabilitation Register (CRR) lookup.
    //   4. If NCAHP: validate ABDM Healthcare Professional Registry (HPR / NCAHP UID).
    // ========================================================================
    const trimmed = params.licenseNo.trim()
    if (!trimmed) {
      return { formatValid: false, statusNote: 'No registration number entered.' }
    }
    if (params.statutoryGroup === 'RCI' && !/^[A-Za-z]{1,3}[-/]?\d{3,8}$/.test(trimmed)) {
      return {
        formatValid: true,
        statusNote: `Queued "${trimmed}" for manual RCI CRR check (standard CRR IDs look like A12345).`,
      }
    }
    return {
      formatValid: true,
      statusNote: `Pre-check format OK — "${trimmed}" queued for Primary Source Verification (${params.statutoryGroup}) under "${params.fullName || 'Applicant'}".`,
    }
  },

  /**
   * Step 5A: Upload credential document via pre-signed encrypted storage URL
   */
  async uploadDocument(kind: DocKind, file: File): Promise<UploadedDocMeta> {
    // ========================================================================
    // TODO: [BACKEND API - ADD THIS FUNCTIONALITY HERE]
    // Endpoint : POST `${API_BASE}/professionals/documents/presign`
    // Payload  : { kind, fileName: file.name, mimeType: file.type, sizeBytes: file.size }
    // Actions  :
    //   1. Validate MIME magic bytes & size limits server-side (<=5MB docs, <=2MB signature).
    //   2. Generate S3/GCS KMS-encrypted pre-signed PUT URL in India region (ap-south-1)
    //      for DPDP Act 2023 data-localization compliance.
    //   3. Upload file bytes, compute SHA-256 checksum, and store metadata row
    //      in `professional_documents` table (never publicly readable).
    // ========================================================================
    return {
      kind,
      name: file.name,
      size: file.size,
      mimeType: file.type,
      remoteKey: `mock-india-kms/${kind}/${Date.now()}-${file.name}`,
    }
  },

  /**
   * Step 5B: Finalize application, issue Instant Provisional ID (#PB-PROV-XXXX),
   * and enqueue Primary Source Verification ticket for Clinical Quality Board.
   */
  async submitApplication(
    payload: ProfessionalRegistrationPayload,
  ): Promise<ProfessionalApplicationReceipt> {
    // ========================================================================
    // TODO: [BACKEND API - ADD THIS FUNCTIONALITY HERE]
    // Endpoint : POST `${API_BASE}/professionals/register/submit`
    // Payload  : ProfessionalRegistrationPayload
    // Actions  :
    //   1. Run full server-side schema validation (Zod / Joi) enforcing conditional
    //      statutory rules (NMC -> SMC + Reg No, RCI -> CRR No, Student -> Supervisor).
    //   2. Persist normalized rows inside a PostgreSQL transaction:
    //        - `professionals` (status = 'PROVISIONAL', provisional_id = '#PB-PROV-XXXX')
    //        - `professional_credentials` (category, degree, university, mode, council IDs)
    //        - `professional_addresses` (encrypted residential KYC address + public clinic address)
    //        - `professional_consents` (timestamp, IP, MHCA 2017 & DPDP 2023 consent version)
    //   3. Create audit review ticket in `admin_verification_queue` (SLA: 24-48h).
    //   4. Issue HttpOnly session cookie (`SameSite=Strict`) allowing Provisional
    //      Sandbox Dashboard access (calendar/profile unlocked; live clients & payouts locked).
    //   5. Trigger confirmation SMS/WhatsApp + Email with Application ID.
    // ========================================================================
    const rand = Math.floor(1000 + Math.random() * 9000)
    const receipt: ProfessionalApplicationReceipt = {
      applicationId: `PB-APP-${new Date().getFullYear()}-${rand}`,
      provisionalWorkspaceId: `#PB-PROV-${rand}`,
      status: 'PROVISIONAL_PENDING_AUDIT',
      submittedAtIso: new Date().toISOString(),
      estimatedSlaHours: '24–48 business hours',
      statutoryLookupQueue: payload.practice.statutoryGroup,
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(
        SUBMITTED_STORAGE_KEY,
        JSON.stringify({ payload, receipt }),
      )
      localStorage.setItem('pb_provisional_id', receipt.provisionalWorkspaceId)
    }

    return receipt
  },
}
