'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Ban,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  FolderLock,
  History,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import {
  adminApi,
  AdminApiError,
  type AdminDocumentItem,
  type AdminUser,
  type AuditLogItem,
  type RegistrationDetail,
  type RegistrationListItem,
  type RegistrationSummary,
} from '@/lib/admin-api';
import { timeAgo, waitMinOf, type QueueCase } from '@/lib/api';

const STAGE_STYLES: Record<string, { label: string; cls: string }> = {
  draft: { label: 'Draft', cls: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]' },
  submitted: { label: 'Submitted', cls: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]' },
  in_review: { label: 'In Review', cls: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]' },
  onboarding_call: { label: 'Onboarding Call', cls: 'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]' },
  verified: { label: 'Verified', cls: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]' },
  changes_requested: { label: 'Changes Needed', cls: 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]' },
  rejected: { label: 'Declined', cls: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]' },
  expired_license: { label: 'Expired License', cls: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]' },
};

function StageBadge({ stage }: { stage: string }) {
  const s = STAGE_STYLES[stage] || { label: stage, cls: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]' };
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${s.cls}`}>
      {s.label}
    </span>
  );
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminDashboard() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<'registrations' | 'queue' | 'audit'>('registrations');

  // Registration review state
  const [items, setItems] = useState<RegistrationListItem[]>([]);
  const [summary, setSummary] = useState<RegistrationSummary>({
    total: 0,
    pendingReview: 0,
    verified: 0,
    rejected: 0,
    changesRequested: 0,
    draft: 0,
    emailVerifiedCount: 0,
  });
  const [stageFilter, setStageFilter] = useState('all');
  const [emailFilter, setEmailFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [listLoading, setListLoading] = useState(false);
  const [listErr, setListErr] = useState('');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<RegistrationDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [busyDocId, setBusyDocId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [internalNotesText, setInternalNotesText] = useState('');
  const [docRejectNotes, setDocRejectNotes] = useState<Record<string, string>>({});

  // Direct email composer
  const [customSubject, setCustomSubject] = useState('');
  const [customMessage, setCustomMessage] = useState('');

  // Talk Now Queue state
  const [cases, setCases] = useState<QueueCase[]>([]);
  const [queueLen, setQueueLen] = useState(0);
  const [online, setOnline] = useState<string[]>([]);
  const [onlinePractitioners, setOnlinePractitioners] = useState<string[]>([]);
  const [queueLoading, setQueueLoading] = useState(false);
  const [queueErr, setQueueErr] = useState('');

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditErr, setAuditErr] = useState('');

  // Check existing HttpOnly admin session on mount
  useEffect(() => {
    let cancelled = false;
    adminApi
      .me()
      .then((user) => {
        if (!cancelled) setAdmin(user);
      })
      .catch(() => {
        if (!cancelled) setAdmin(null);
      })
      .finally(() => {
        if (!cancelled) setAuthChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadRegistrations = useCallback(async () => {
    if (!admin) return;
    setListLoading(true);
    setListErr('');
    try {
      const data = await adminApi.listRegistrations({
        stage: stageFilter,
        emailVerified: emailFilter,
        q: searchQuery,
        page,
        limit: 20,
      });
      setItems(data.items);
      setSummary(data.summary);
      setTotalPages(data.pagination.totalPages);
      setTotalItems(data.pagination.total);
    } catch (e) {
      const err = e as AdminApiError;
      if (err.status === 401) {
        setAdmin(null);
      } else {
        setListErr(err.message);
      }
    } finally {
      setListLoading(false);
    }
  }, [admin, stageFilter, emailFilter, searchQuery, page]);

  const loadDetail = useCallback(async (accountId: string, preserveNotice = false) => {
    setDetailLoading(true);
    if (!preserveNotice) setActionNotice(null);
    try {
      const data = await adminApi.getRegistration(accountId);
      setDetail(data);
    } catch (e) {
      setActionNotice({ kind: 'err', text: (e as Error).message });
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const loadQueue = useCallback(async () => {
    if (!admin) return;
    setQueueLoading(true);
    try {
      const q = await adminApi.getQueue();
      const sorted = [...(q.cases || [])].sort(
        (a, b) => +new Date(a.created_at) - +new Date(b.created_at),
      );
      setCases(sorted);
      setQueueLen(q.queue_len ?? sorted.length);
      setOnline(q.online_listeners || []);
      setOnlinePractitioners(q.online_practitioners || []);
      setQueueErr('');
    } catch (e) {
      setQueueErr((e as Error).message);
    } finally {
      setQueueLoading(false);
    }
  }, [admin]);

  const loadAuditLogs = useCallback(async () => {
    if (!admin) return;
    setAuditLoading(true);
    setAuditErr('');
    try {
      const res = await adminApi.listAuditLogs(50);
      setAuditLogs(res.items);
    } catch (e) {
      setAuditErr((e as Error).message);
    } finally {
      setAuditLoading(false);
    }
  }, [admin]);

  useEffect(() => {
    if (admin && activeTab === 'registrations') {
      void loadRegistrations();
    }
  }, [admin, activeTab, loadRegistrations]);

  useEffect(() => {
    if (admin && selectedId) {
      void loadDetail(selectedId);
    }
  }, [admin, selectedId, loadDetail]);

  useEffect(() => {
    if (!admin || activeTab !== 'queue') return;
    void loadQueue();
    const t = setInterval(() => {
      void loadQueue();
    }, 8000);
    return () => clearInterval(t);
  }, [admin, activeTab, loadQueue]);

  useEffect(() => {
    if (admin && activeTab === 'audit') {
      void loadAuditLogs();
    }
  }, [admin, activeTab, loadAuditLogs]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr('');
    setLoginBusy(true);
    try {
      const res = await adminApi.login(emailInput.trim(), passwordInput);
      setAdmin(res.admin);
      setPasswordInput('');
    } catch (err) {
      setLoginErr((err as Error).message);
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    try {
      await adminApi.logout();
    } catch {
      /* ignore */
    }
    setAdmin(null);
    setSelectedId(null);
    setDetail(null);
  }

  async function handleOpenDoc(doc: AdminDocumentItem, disposition: 'inline' | 'attachment') {
    setActionNotice(null);
    setBusyDocId(doc.id);
    try {
      const { blob } = await adminApi.downloadDocumentBlob(doc.id, disposition);
      const url = URL.createObjectURL(blob);
      if (disposition === 'inline') {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        const a = document.createElement('a');
        a.href = url;
        a.download = doc.originalFilename || `${doc.kind}.bin`;
        a.click();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      setActionNotice({ kind: 'err', text: (e as Error).message });
    } finally {
      setBusyDocId(null);
    }
  }

  async function handleDocReview(doc: AdminDocumentItem, status: 'approved' | 'rejected') {
    if (!selectedId) return;
    const note = docRejectNotes[doc.id]?.trim() || '';
    if (status === 'rejected' && note.length < 3) {
      setActionNotice({ kind: 'err', text: 'Enter a brief rejection reason (min 3 chars) for this document first.' });
      return;
    }
    setActionBusy(true);
    setBusyDocId(doc.id);
    setActionNotice(null);
    try {
      const res = await adminApi.reviewDocument(doc.id, status, status === 'rejected' ? note : undefined);
      setDocRejectNotes((prev) => {
        const next = { ...prev };
        delete next[doc.id];
        return next;
      });
      setActionNotice({
        kind: 'ok',
        text: `Document "${doc.kind.toUpperCase()}" marked ${status}${res.emailSent ? ' — email notification sent to applicant.' : '.'}`,
      });
      await Promise.all([loadDetail(selectedId, true), loadRegistrations()]);
    } catch (e) {
      setActionNotice({ kind: 'err', text: (e as Error).message });
    } finally {
      setActionBusy(false);
      setBusyDocId(null);
    }
  }

  async function handleApproveAllDocs() {
    if (!selectedId) return;
    setActionBusy(true);
    setActionNotice(null);
    try {
      const res = await adminApi.approveAllDocuments(selectedId);
      setActionNotice({
        kind: 'ok',
        text:
          res.approvedCount === 0
            ? 'All stored documents were already approved.'
            : `Approved ${res.approvedCount} document(s) (${res.approvedKinds.join(', ')})${
                res.emailSent ? ' — approval emails sent.' : '.'
              }`,
      });
      await Promise.all([loadDetail(selectedId, true), loadRegistrations()]);
    } catch (e) {
      setActionNotice({ kind: 'err', text: (e as Error).message });
    } finally {
      setActionBusy(false);
    }
  }

  async function handleDecision(
    decision: 'approve' | 'decline' | 'request_changes' | 'in_review' | 'call_scheduled' | 'suspend',
  ) {
    if (!selectedId) return;
    if (
      ['decline', 'request_changes', 'call_scheduled', 'suspend'].includes(decision) &&
      feedbackText.trim().length < 5
    ) {
      setActionNotice({
        kind: 'err',
        text: 'Provide a clear reason / applicant feedback (at least 5 characters) for this decision.',
      });
      return;
    }
    setActionBusy(true);
    setActionNotice(null);
    try {
      const res = await adminApi.decideRegistration(selectedId, {
        decision,
        applicantFeedback: feedbackText.trim() || undefined,
        internalNotes: internalNotesText.trim() || undefined,
      });
      setActionNotice({
        kind: 'ok',
        text: `Application updated to "${res.verificationStage}" (${res.decision})${
          res.emailSent ? ' — confirmation email sent to applicant.' : '.'
        }`,
      });
      setFeedbackText('');
      setInternalNotesText('');
      await Promise.all([loadDetail(selectedId, true), loadRegistrations()]);
    } catch (e) {
      setActionNotice({ kind: 'err', text: (e as Error).message });
    } finally {
      setActionBusy(false);
    }
  }

  async function handleSendCustomEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    if (customSubject.trim().length < 3 || customMessage.trim().length < 5) {
      setActionNotice({
        kind: 'err',
        text: 'Enter an email subject (min 3 chars) and message (min 5 chars).',
      });
      return;
    }
    setActionBusy(true);
    setActionNotice(null);
    try {
      const res = await adminApi.notifyPractitioner(selectedId, {
        subject: customSubject.trim(),
        message: customMessage.trim(),
      });
      setCustomSubject('');
      setCustomMessage('');
      setActionNotice({
        kind: 'ok',
        text: res.sent
          ? `Email sent to ${res.email}.`
          : `Email logged (SMTP skipped in ${res.deliveryMode} mode).`,
      });
    } catch (err) {
      setActionNotice({ kind: 'err', text: (err as Error).message });
    } finally {
      setActionBusy(false);
    }
  }

  function clearFilters() {
    setStageFilter('all');
    setEmailFilter('all');
    setSearchQuery('');
    setPage(1);
  }

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540] grid place-items-center px-4">
        <p className="text-sm text-[#475569]">Checking admin session…</p>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540] flex flex-col justify-center px-4">
        <div className="mx-auto w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(10,37,64,0.06)]">
          <div className="flex items-center gap-2.5 text-[#0F5257]">
            <ShieldCheck className="size-5" />
            <span className="font-pro-mono text-xs font-medium uppercase tracking-wider">Admin Verification Portal</span>
          </div>
          <h1 className="mt-2 text-xl font-semibold text-[#0A2540]">Sign in to Admin Console</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Authorized <span className="font-pro-mono text-xs">clinical_reviewer</span> and{' '}
            <span className="font-pro-mono text-xs">super_admin</span> access only. All document views and approval
            decisions are audit-logged.
          </p>

          {loginErr && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
              <AlertCircle className="size-4 shrink-0" />
              <span>{loginErr}</span>
            </div>
          )}

          <form className="mt-5 space-y-3.5" onSubmit={handleLogin}>
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-[#334155] mb-1">
                Admin email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="admin@psycbridge.in"
                className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0A2540] outline-none focus:border-[#0F5257] focus:ring-3 focus:ring-[#0F5257]/12"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-[#334155] mb-1">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter admin password"
                className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0A2540] outline-none focus:border-[#0F5257] focus:ring-3 focus:ring-[#0F5257]/12"
              />
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#0F5257] px-5 text-sm font-medium text-white hover:bg-[#0B3F43] disabled:opacity-60"
            >
              {loginBusy ? 'Signing in…' : 'Sign in to Admin Panel →'}
            </button>
          </form>

          <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B] flex items-center justify-between">
            <Link href="/login" className="font-medium text-[#0F5257] hover:underline no-underline">
              ← Back to sign in
            </Link>
            <span className="font-pro-mono text-[11px]">npm run create-admin</span>
          </div>
        </div>
      </div>
    );
  }

  const oldest = cases[0]?.created_at;
  const attention = cases.slice(0, 8);
  const rowKind = (c: QueueCase) => {
    const high = (c.risk || '').toLowerCase() === 'high' || (c.risk || '').toLowerCase() === 'critical_sos';
    const stuck = waitMinOf(c.created_at) > 15;
    return {
      danger: high,
      issue: high
        ? 'High-risk flag · awaiting warm handoff'
        : stuck
          ? 'Queue wait above 15 minutes'
          : `Waiting for a listener · ${c.lang}`,
      status: high ? 'Needs attention' : stuck ? 'Stuck' : 'Monitor',
    };
  };

  const hasUnapprovedStoredDocs = Boolean(
    detail?.documents.some((d) => d.processingStatus === 'stored' && d.reviewStatus !== 'approved'),
  );
  const isVerifiedAccount = detail?.accountStatus === 'active' || detail?.verificationStage === 'verified';
  const missingDocsList = detail?.missingRequiredDocs || [];
  const rejectedDocsList = detail?.rejectedDocs || [];
  const approveLockReasons: string[] = [];
  if (detail && !detail.contact.emailVerified) approveLockReasons.push('email not verified');
  if (detail && detail.verificationStage === 'draft') approveLockReasons.push('application still in draft');
  if (detail && missingDocsList.length > 0) {
    approveLockReasons.push(`missing required doc(s): ${missingDocsList.join(', ')}`);
  }
  if (detail && rejectedDocsList.length > 0) {
    approveLockReasons.push(`rejected doc(s) must be re-uploaded/approved: ${rejectedDocsList.join(', ')}`);
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540]">
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 text-[#0A2540] no-underline">
              <span className="grid size-8 place-items-center rounded-lg bg-[#0F5257] text-xs font-bold text-white">
                PB
              </span>
              <span>
                <strong className="block text-sm font-semibold leading-tight">psycBridge</strong>
                <span className="block text-[11px] text-[#64748B]">Admin &amp; Verification Console</span>
              </span>
            </Link>

            <nav className="flex items-center gap-1 ml-2 sm:ml-4 border-l border-[#E2E8F0] pl-2 sm:pl-4 text-xs font-medium overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('registrations')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 whitespace-nowrap ${
                  activeTab === 'registrations'
                    ? 'bg-[#F0FDFA] text-[#0F5257]'
                    : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <UserCheck className="size-3.5" /> Registrations ({summary.pendingReview})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('queue')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 whitespace-nowrap ${
                  activeTab === 'queue' ? 'bg-[#F0FDFA] text-[#0F5257]' : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <MessageSquare className="size-3.5" /> Queue ({queueLen})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('audit')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 whitespace-nowrap ${
                  activeTab === 'audit' ? 'bg-[#F0FDFA] text-[#0F5257]' : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <History className="size-3.5" /> Audit Trail
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs shrink-0">
            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 text-[#334155]">
              <ShieldCheck className="size-3.5 text-[#0F5257]" />
              <span>{admin.email}</span>
              <span className="font-pro-mono text-[10px] uppercase text-[#64748B]">({admin.role})</span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-medium text-[#334155] hover:bg-[#F8FAFC]"
            >
              <Lock className="size-3.5" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {activeTab === 'registrations' ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-pro-mono text-[11px] font-medium uppercase tracking-wider text-[#0F5257]">
                  <FolderLock className="size-3.5" /> Clinical Quality Board · KYC Vault
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0A2540]">
                  Practitioner Registrations &amp; Document Verification
                </h1>
                <p className="mt-1 text-sm text-[#475569]">
                  Every document approval/rejection and application decision notifies the applicant via email.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadRegistrations()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0A2540] hover:bg-[#F8FAFC]"
                >
                  <RefreshCw className={`size-3.5 ${listLoading ? 'animate-spin' : ''}`} /> Refresh
                </button>
                <Link href="/professional/register" className="no-underline">
                  <button
                    type="button"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0A2540] hover:bg-[#F8FAFC]"
                  >
                    <Activity className="size-3.5 text-[#0F5257]" /> Registration Portal
                  </button>
                </Link>
              </div>
            </div>

            {/* Clickable KPI Filter Cards */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <button
                type="button"
                onClick={clearFilters}
                className={`rounded-xl border bg-white p-4 text-left transition-colors hover:border-[#0F5257] ${
                  stageFilter === 'all' && emailFilter === 'all' ? 'border-[#0F5257] ring-2 ring-[#0F5257]/10' : 'border-[#E2E8F0]'
                }`}
              >
                <span className="text-xs text-[#64748B]">Total Registered</span>
                <p className="font-pro-mono mt-1.5 text-2xl font-semibold text-[#0A2540]">{summary.total}</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">{summary.draft} draft(s)</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStageFilter('all');
                  setEmailFilter('true');
                  setPage(1);
                }}
                className={`rounded-xl border bg-white p-4 text-left transition-colors hover:border-[#0F5257] ${
                  emailFilter === 'true' ? 'border-[#0F5257] ring-2 ring-[#0F5257]/10' : 'border-[#E2E8F0]'
                }`}
              >
                <span className="text-xs text-[#64748B]">Email Verified</span>
                <p className="font-pro-mono mt-1.5 text-2xl font-semibold text-[#0F5257]">{summary.emailVerifiedCount}</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">Click to filter verified</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStageFilter('submitted');
                  setEmailFilter('all');
                  setPage(1);
                }}
                className={`rounded-xl border bg-white p-4 text-left transition-colors hover:border-[#1D4ED8] ${
                  stageFilter === 'submitted' ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/10' : 'border-[#E2E8F0]'
                }`}
              >
                <span className="text-xs text-[#64748B]">Pending Review</span>
                <p className="font-pro-mono mt-1.5 text-2xl font-semibold text-[#1D4ED8]">{summary.pendingReview}</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">{summary.changesRequested} changes needed</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStageFilter('verified');
                  setEmailFilter('all');
                  setPage(1);
                }}
                className={`rounded-xl border bg-white p-4 text-left transition-colors hover:border-[#059669] ${
                  stageFilter === 'verified' ? 'border-[#059669] ring-2 ring-[#059669]/10' : 'border-[#E2E8F0]'
                }`}
              >
                <span className="text-xs text-[#64748B]">Verified / Active</span>
                <p className="font-pro-mono mt-1.5 text-2xl font-semibold text-[#059669]">{summary.verified}</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">Publicly listed</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStageFilter('rejected');
                  setEmailFilter('all');
                  setPage(1);
                }}
                className={`rounded-xl border bg-white p-4 text-left transition-colors hover:border-[#B91C1C] ${
                  stageFilter === 'rejected' ? 'border-[#B91C1C] ring-2 ring-[#B91C1C]/10' : 'border-[#E2E8F0]'
                }`}
              >
                <span className="text-xs text-[#64748B]">Declined</span>
                <p className="font-pro-mono mt-1.5 text-2xl font-semibold text-[#B91C1C]">{summary.rejected}</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">Suspended accounts</p>
              </button>
            </div>

            {listErr && (
              <div className="flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C]">
                <AlertCircle className="size-4 shrink-0" />
                <span>{listErr}</span>
              </div>
            )}

            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#94A3B8]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name, email, phone, PB-PROV ID, or license no…"
                  className="h-9.5 w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 text-xs text-[#0A2540] outline-none focus:border-[#0F5257]"
                />
              </div>
              <select
                aria-label="Filter by stage"
                value={stageFilter}
                onChange={(e) => {
                  setStageFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A2540] outline-none focus:border-[#0F5257]"
              >
                <option value="all">All stages</option>
                <option value="submitted">Submitted</option>
                <option value="in_review">In Review</option>
                <option value="onboarding_call">Onboarding Call</option>
                <option value="verified">Verified</option>
                <option value="changes_requested">Changes Requested</option>
                <option value="rejected">Declined</option>
                <option value="draft">Draft</option>
              </select>
              <select
                aria-label="Filter by email verification"
                value={emailFilter}
                onChange={(e) => {
                  setEmailFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A2540] outline-none focus:border-[#0F5257]"
              >
                <option value="all">All email statuses</option>
                <option value="true">Email verified only</option>
                <option value="false">Email unverified</option>
              </select>
              {(stageFilter !== 'all' || emailFilter !== 'all' || searchQuery) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-9.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs font-medium text-[#475569] hover:text-[#0A2540]"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Split View: Registrations Table + Inspector Panel */}
            <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] items-start">
              <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="border-b border-[#E2E8F0] px-4 py-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#0A2540]">
                    Registered Users ({totalItems})
                  </h2>
                  <span className="text-[11px] text-[#64748B]">Click a row to inspect documents &amp; decide</span>
                </div>

                {listLoading && items.length === 0 ? (
                  <div className="px-4 py-12 text-center text-xs text-[#64748B]">Loading registrations…</div>
                ) : items.length === 0 ? (
                  <div className="px-4 py-12 text-center text-xs text-[#64748B]">
                    No registrations match the current filters.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] max-h-[680px] overflow-y-auto">
                    {items.map((item) => {
                      const active = selectedId === item.accountId;
                      return (
                        <button
                          key={item.accountId}
                          type="button"
                          onClick={() => setSelectedId(item.accountId)}
                          className={`w-full text-left px-4 py-3.5 transition-colors hover:bg-[#F8FAFC] ${
                            active ? 'bg-[#F0FDFA]/70 border-l-3 border-l-[#0F5257]' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <strong className="text-sm font-semibold text-[#0A2540] truncate">
                                  {item.fullLegalName}
                                </strong>
                                <StageBadge stage={item.verificationStage} />
                              </div>
                              <p className="mt-1 text-xs text-[#475569] truncate">
                                {item.category || 'Draft — category not set'}
                                {item.statutoryGroup ? ` · ${item.statutoryGroup}` : ''}
                                {item.licenseNumber ? ` · #${item.licenseNumber}` : ''}
                              </p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748B]">
                                <span className="inline-flex items-center gap-1">
                                  <Mail className="size-3" />
                                  {item.email || 'No email'}
                                  {item.emailVerified ? (
                                    <span className="text-[#059669] font-medium">✓ Verified</span>
                                  ) : (
                                    <span className="text-[#B45309] font-medium">Unverified</span>
                                  )}
                                </span>
                                {item.phoneE164 && (
                                  <span className="inline-flex items-center gap-1">
                                    <Phone className="size-3" />
                                    {item.phoneE164}
                                    {item.phoneVerified && <span className="text-[#059669]">✓</span>}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="text-right shrink-0 space-y-1">
                              {item.temporaryLoginId && (
                                <span className="font-pro-mono block text-[11px] font-medium text-[#0F5257]">
                                  {item.temporaryLoginId}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#475569]">
                                <FileText className="size-3" /> {item.approvedDocsCount}/{item.storedDocsCount} approved
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {totalPages > 1 && (
                  <div className="border-t border-[#E2E8F0] px-4 py-2.5 flex items-center justify-between text-xs text-[#475569]">
                    <span>
                      Page {page} of {totalPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex h-7 items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 text-xs disabled:opacity-40"
                      >
                        <ChevronLeft className="size-3.5" /> Prev
                      </button>
                      <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="inline-flex h-7 items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 text-xs disabled:opacity-40"
                      >
                        Next <ChevronRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* Detail & Verification Inspector */}
              <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                {!selectedId ? (
                  <div className="px-6 py-16 text-center space-y-2">
                    <FolderLock className="mx-auto size-8 text-[#94A3B8]" />
                    <p className="text-sm font-medium text-[#0A2540]">Select a practitioner to inspect</p>
                    <p className="text-xs text-[#64748B]">
                      View email/OTP verification logs, preview uploaded KYC documents, approve/reject each document by email, and accept or decline the request.
                    </p>
                  </div>
                ) : detailLoading || !detail ? (
                  <div className="px-6 py-16 text-center text-xs text-[#64748B]">Loading applicant dossier…</div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] max-h-[820px] overflow-y-auto">
                    {/* Header */}
                    <div className="p-5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-base font-semibold text-[#0A2540]">{detail.profile.fullLegalName}</h2>
                            <StageBadge stage={detail.verificationStage} />
                            <span className="font-pro-mono rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] uppercase text-[#475569]">
                              acct: {detail.accountStatus}
                            </span>
                          </div>
                          <p className="font-pro-mono mt-1 text-[11px] text-[#64748B]">
                            {detail.applicationId || 'Not submitted'} · {detail.temporaryLoginId || 'No temp ID'} · Folder:{' '}
                            {detail.folderName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void loadDetail(detail.accountId, true)}
                          className="inline-flex h-7 items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 text-[11px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                        >
                          <RefreshCw className={`size-3 ${detailLoading ? 'animate-spin' : ''}`} /> Reload
                        </button>
                      </div>

                      {/* Verification Status Strip */}
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <div
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            detail.contact.emailVerified
                              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                              : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-semibold">
                            {detail.contact.emailVerified ? (
                              <BadgeCheck className="size-3.5 text-[#059669]" />
                            ) : (
                              <ShieldAlert className="size-3.5 text-[#D97706]" />
                            )}
                            <span>Email {detail.contact.emailVerified ? 'Verified' : 'Unverified (Required)'}</span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px]">{detail.contact.email || 'Not provided'}</p>
                        </div>

                        <div
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            detail.contact.phoneVerified
                              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                              : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-semibold">
                            <Phone className="size-3.5" />
                            <span>Phone {detail.contact.phoneVerified ? 'Verified' : 'Optional / Unverified'}</span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px]">{detail.contact.phoneE164 || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Credentials & Addresses */}
                    <div className="p-5 space-y-2.5 text-xs">
                      <h3 className="font-semibold text-[#0A2540]">Credentials &amp; Location</h3>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[#475569]">
                        <div>
                          <span className="text-[#64748B]">Category:</span>{' '}
                          <strong className="text-[#0A2540]">{detail.profile.category || '—'}</strong>
                        </div>
                        <div>
                          <span className="text-[#64748B]">Base:</span>{' '}
                          <strong className="text-[#0A2540]">
                            {detail.profile.city}, {detail.profile.state}
                          </strong>
                        </div>
                        {detail.credentials && (
                          <>
                            <div>
                              <span className="text-[#64748B]">Board:</span>{' '}
                              <strong className="text-[#0A2540]">{detail.credentials.statutoryGroup}</strong>
                            </div>
                            <div>
                              <span className="text-[#64748B]">License:</span>{' '}
                              <strong className="font-pro-mono text-[#0A2540]">
                                {detail.credentials.licenseNumber || 'N/A'}
                              </strong>
                            </div>
                            <div className="col-span-2">
                              <span className="text-[#64748B]">Degree:</span>{' '}
                              <strong className="text-[#0A2540]">
                                {detail.credentials.highestQualification} · {detail.credentials.universityName} (
                                {detail.credentials.qualifyingYear})
                              </strong>
                            </div>
                          </>
                        )}
                      </div>
                      {detail.addresses.residential_kyc && (
                        <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-[11px] text-[#475569]">
                          <strong className="text-[#0A2540]">Residential KYC (decrypted for review):</strong>{' '}
                          {detail.addresses.residential_kyc.line1}, {detail.addresses.residential_kyc.city},{' '}
                          {detail.addresses.residential_kyc.state} {detail.addresses.residential_kyc.pincode}
                        </div>
                      )}
                    </div>

                    {/* Uploaded KYC Documents */}
                    <div className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-xs font-semibold text-[#0A2540]">
                            Uploaded Documents ({detail.documents.length})
                          </h3>
                          {missingDocsList.length > 0 && (
                            <span className="block text-[11px] font-medium text-[#B45309]">
                              Missing: {missingDocsList.join(', ')}
                            </span>
                          )}
                        </div>
                        {hasUnapprovedStoredDocs && (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => void handleApproveAllDocs()}
                            className="inline-flex h-7.5 items-center gap-1 rounded-md bg-[#0F5257] px-2.5 text-[11px] font-medium text-white hover:bg-[#0B3F43] disabled:opacity-50"
                          >
                            <CheckCheck className="size-3.5" /> Approve All Stored Docs
                          </button>
                        )}
                      </div>

                      {actionNotice && (
                        <div
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                            actionNotice.kind === 'ok'
                              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                              : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                          }`}
                        >
                          {actionNotice.kind === 'ok' ? (
                            <CheckCircle2 className="size-4 shrink-0" />
                          ) : (
                            <AlertCircle className="size-4 shrink-0" />
                          )}
                          <span>{actionNotice.text}</span>
                        </div>
                      )}

                      {detail.documents.length === 0 ? (
                        <p className="text-xs text-[#64748B]">No documents uploaded yet.</p>
                      ) : (
                        <div className="space-y-2.5">
                          {detail.documents.map((doc) => (
                            <div
                              key={doc.id}
                              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-pro-mono text-[11px] font-semibold uppercase text-[#0F5257]">
                                      {doc.kind}
                                    </span>
                                    <span
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                        doc.reviewStatus === 'approved'
                                          ? 'bg-[#ECFDF5] text-[#047857]'
                                          : doc.reviewStatus === 'rejected'
                                            ? 'bg-[#FEF2F2] text-[#B91C1C]'
                                            : 'bg-[#E2E8F0] text-[#334155]'
                                      }`}
                                    >
                                      {doc.reviewStatus}
                                    </span>
                                    <span className="text-[11px] text-[#64748B]">{formatBytes(doc.sizeBytes)}</span>
                                  </div>
                                  <p className="mt-0.5 truncate text-[#334155]">{doc.originalFilename}</p>
                                  {doc.storageAddress && (
                                    <p className="font-pro-mono mt-0.5 truncate text-[10px] text-[#64748B]">
                                      {doc.storageAddress}
                                    </p>
                                  )}
                                  {doc.rejectionNote && (
                                    <p className="mt-1 text-[11px] text-[#B91C1C]">Rejection note: {doc.rejectionNote}</p>
                                  )}
                                </div>

                                {doc.processingStatus === 'stored' && (
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      disabled={busyDocId === doc.id}
                                      onClick={() => void handleOpenDoc(doc, 'inline')}
                                      title="Preview in new tab"
                                      className="inline-flex h-7 items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 text-[11px] font-medium text-[#0A2540] hover:bg-[#F1F5F9] disabled:opacity-50"
                                    >
                                      <ExternalLink className="size-3" /> View
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyDocId === doc.id}
                                      onClick={() => void handleOpenDoc(doc, 'attachment')}
                                      title="Download file"
                                      className="inline-flex h-7 items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 text-[11px] font-medium text-[#0A2540] hover:bg-[#F1F5F9] disabled:opacity-50"
                                    >
                                      <Download className="size-3" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              {doc.processingStatus === 'stored' && (
                                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#E2E8F0]">
                                  <input
                                    type="text"
                                    value={docRejectNotes[doc.id] || ''}
                                    onChange={(e) =>
                                      setDocRejectNotes((prev) => ({ ...prev, [doc.id]: e.target.value }))
                                    }
                                    placeholder="Rejection reason (emailed to applicant if rejecting)…"
                                    className="h-7 flex-1 min-w-[140px] rounded border border-[#CBD5E1] bg-white px-2 text-[11px] outline-none focus:border-[#0F5257]"
                                  />
                                  <button
                                    type="button"
                                    disabled={actionBusy || busyDocId === doc.id}
                                    onClick={() => void handleDocReview(doc, 'approved')}
                                    className="inline-flex h-7 items-center gap-1 rounded bg-[#ECFDF5] border border-[#A7F3D0] px-2 text-[11px] font-medium text-[#047857] hover:bg-[#D1FAE5] disabled:opacity-50"
                                  >
                                    <FileCheck2 className="size-3" /> {busyDocId === doc.id ? 'Saving…' : 'Approve doc'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={actionBusy || busyDocId === doc.id}
                                    onClick={() => void handleDocReview(doc, 'rejected')}
                                    className="inline-flex h-7 items-center gap-1 rounded bg-[#FEF2F2] border border-[#FECACA] px-2 text-[11px] font-medium text-[#B91C1C] hover:bg-[#FEE2E2] disabled:opacity-50"
                                  >
                                    <XCircle className="size-3" /> Reject doc
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* OTP Verification History */}
                    {detail.otpHistory.length > 0 && (
                      <div className="p-5 space-y-2">
                        <h3 className="text-xs font-semibold text-[#0A2540]">Recent OTP Verification Log</h3>
                        <div className="space-y-1.5">
                          {detail.otpHistory.slice(0, 5).map((o) => (
                            <div
                              key={o.id}
                              className="flex items-center justify-between gap-2 rounded-md bg-[#F8FAFC] px-2.5 py-1.5 text-[11px] text-[#475569]"
                            >
                              <span>
                                <strong className="uppercase text-[#0A2540]">{o.channel}</strong> ({o.purpose}) ·{' '}
                                {o.maskedTarget}
                              </span>
                              <span className="font-pro-mono">
                                {o.status} ({o.attempts}/{o.maxAttempts})
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Review History & Signed Declarations */}
                    {(detail.reviews.length > 0 || detail.consents.length > 0) && (
                      <div className="p-5 space-y-3">
                        {detail.consents.length > 0 && (
                          <div>
                            <h3 className="text-xs font-semibold text-[#0A2540] mb-1.5">Signed Legal Attestations</h3>
                            <div className="flex flex-wrap gap-1.5">
                              {detail.consents.map((c) => (
                                <span
                                  key={c.id}
                                  className="inline-flex items-center gap-1 rounded bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 text-[10px] font-medium text-[#065F46]"
                                >
                                  <CheckCircle2 className="size-3" /> {c.consent_type} (v{c.policy_version})
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {detail.reviews.length > 0 && (
                          <div>
                            <h3 className="text-xs font-semibold text-[#0A2540] mb-1.5">Review Timeline</h3>
                            <div className="space-y-1.5">
                              {detail.reviews.slice(0, 5).map((rv) => (
                                <div key={rv.id} className="rounded-md bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1.5 text-[11px]">
                                  <div className="flex items-center justify-between text-[#0A2540] font-medium">
                                    <span className="uppercase font-pro-mono text-[10px]">{rv.decision}</span>
                                    <span className="text-[10px] text-[#64748B]">
                                      {new Date(rv.created_at).toLocaleString()}
                                    </span>
                                  </div>
                                  {rv.applicant_feedback && (
                                    <p className="mt-0.5 text-[#475569]">Feedback: {rv.applicant_feedback}</p>
                                  )}
                                  {rv.internal_notes && (
                                    <p className="mt-0.5 text-[#64748B]">Internal: {rv.internal_notes}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Direct Email to Applicant */}
                    <form onSubmit={handleSendCustomEmail} className="p-5 space-y-2.5 bg-white">
                      <h3 className="text-xs font-semibold text-[#0A2540]">Direct Email to Applicant</h3>
                      <input
                        type="text"
                        value={customSubject}
                        onChange={(e) => setCustomSubject(e.target.value)}
                        placeholder="Email subject (e.g. Onboarding call link or document query)…"
                        className="h-8.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A2540] outline-none focus:border-[#0F5257]"
                      />
                      <textarea
                        rows={2}
                        value={customMessage}
                        onChange={(e) => setCustomMessage(e.target.value)}
                        placeholder="Write message to send to applicant email…"
                        className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0A2540] outline-none focus:border-[#0F5257]"
                      />
                      <button
                        type="submit"
                        disabled={actionBusy || !detail.contact.email}
                        className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-[#0F5257] bg-[#F0FDFA] px-3 text-xs font-medium text-[#0F5257] hover:bg-[#CCFBF1] disabled:opacity-45"
                      >
                        <Send className="size-3.5" /> Send Email to {detail.contact.email || 'applicant'}
                      </button>
                    </form>

                    {/* Decision Actions */}
                    <div className="p-5 space-y-3 bg-[#F8FAFC]/60">
                      <h3 className="text-xs font-semibold text-[#0A2540]">Verification Decision</h3>

                      {actionNotice && (
                        <div
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                            actionNotice.kind === 'ok'
                              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                              : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                          }`}
                        >
                          {actionNotice.kind === 'ok' ? (
                            <CheckCircle2 className="size-4 shrink-0" />
                          ) : (
                            <AlertCircle className="size-4 shrink-0" />
                          )}
                          <span>{actionNotice.text}</span>
                        </div>
                      )}

                      {!detail.canApprove && approveLockReasons.length > 0 && (
                        <div className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] text-[#92400E]">
                          <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                          <span>Accept locked: {approveLockReasons.join('; ')}.</span>
                        </div>
                      )}

                      <textarea
                        rows={2}
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        placeholder="Applicant feedback / reason (emailed to applicant; required for Schedule Call, Request Changes, Decline, Suspend)…"
                        className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0A2540] outline-none focus:border-[#0F5257]"
                      />
                      <input
                        type="text"
                        value={internalNotesText}
                        onChange={(e) => setInternalNotesText(e.target.value)}
                        placeholder="Optional internal audit notes (never emailed to applicant)…"
                        className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs text-[#0A2540] outline-none focus:border-[#0F5257]"
                      />

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={actionBusy || !detail.canApprove || (detail.verificationStage === 'verified' && detail.accountStatus === 'active')}
                          onClick={() => void handleDecision('approve')}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 text-xs font-medium text-white hover:bg-[#047857] disabled:opacity-45"
                        >
                          <CheckCircle2 className="size-3.5" />{' '}
                          {detail.verificationStage === 'verified' && detail.accountStatus === 'active'
                            ? 'Verified & Active'
                            : actionBusy
                              ? 'Processing…'
                              : 'Accept & Activate'}
                        </button>
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void handleDecision('in_review')}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0A2540] hover:bg-[#F1F5F9] disabled:opacity-45"
                        >
                          <Clock3 className="size-3.5" /> Mark In Review
                        </button>
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void handleDecision('call_scheduled')}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] px-3 text-xs font-medium text-[#6D28D9] hover:bg-[#EDE9FE] disabled:opacity-45"
                        >
                          <CalendarClock className="size-3.5" /> Schedule Call
                        </button>
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void handleDecision('request_changes')}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#FED7AA] bg-[#FFF7ED] px-3 text-xs font-medium text-[#C2410C] hover:bg-[#FFEDD5] disabled:opacity-45"
                        >
                          Request Changes
                        </button>
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void handleDecision('decline')}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 text-xs font-medium text-white hover:bg-[#B91C1C] disabled:opacity-45"
                        >
                          <XCircle className="size-3.5" /> Decline
                        </button>
                        {isVerifiedAccount && (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => void handleDecision('suspend')}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-45"
                          >
                            <Ban className="size-3.5" /> Suspend Account
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </>
        ) : activeTab === 'queue' ? (
          /* Live Talk Now Queue backed by /api/v1/admin/queue */
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-pro-mono text-[11px] font-medium uppercase tracking-wider text-[#059669]">
                  <span className="size-2 rounded-full bg-[#059669]" /> Live Queue Monitor
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0A2540]">Queue &amp; Safety Operations</h1>
                <p className="mt-1 text-sm text-[#475569]">
                  Routing health, wait durations, and active clinicians from PostgreSQL. Message contents are excluded by policy.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadQueue()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0A2540] hover:bg-[#F8FAFC]"
                >
                  <RefreshCw className={`size-3.5 ${queueLoading ? 'animate-spin' : ''}`} /> Refresh Queue
                </button>
                <Link href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5257] hover:underline no-underline">
                  Open Listener Desk <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>

            {queueErr && (
              <div className="flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C]">
                <AlertCircle className="size-4 shrink-0" />
                <span>{queueErr}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span>Waiting now</span>
                  <Users className="size-4 text-[#0F5257]" />
                </div>
                <p className="font-pro-mono mt-2 text-2xl font-semibold text-[#0A2540]">{queueLen}</p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span>Listeners online</span>
                  <CheckCircle2 className="size-4 text-[#059669]" />
                </div>
                <p className="font-pro-mono mt-2 text-2xl font-semibold text-[#0A2540]">{online.length}</p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span>Verified clinicians online</span>
                  <ShieldCheck className="size-4 text-[#0F5257]" />
                </div>
                <p className="font-pro-mono mt-2 text-2xl font-semibold text-[#0A2540]">{onlinePractitioners.length}</p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span>Oldest wait</span>
                  <Clock3 className="size-4 text-[#B45309]" />
                </div>
                <p className="font-pro-mono mt-2 text-2xl font-semibold text-[#0A2540]">
                  {oldest ? timeAgo(oldest) : '—'}
                </p>
              </div>
            </div>

            <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="border-b border-[#E2E8F0] px-5 py-4">
                <h2 className="text-sm font-semibold text-[#0A2540]">Cases needing attention ({attention.length})</h2>
              </div>
              {attention.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-[#64748B]">Queue empty.</div>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {attention.map((item) => {
                    const k = rowKind(item);
                    return (
                      <article key={item.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                        <div className="min-w-0">
                          <strong className="block text-sm font-semibold text-[#0A2540]">{item.nickname}</strong>
                          <p className="truncate text-xs text-[#64748B]">{k.issue}</p>
                        </div>
                        <span className="font-pro-mono text-xs text-[#0A2540]">{timeAgo(item.created_at)}</span>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : (
          /* Audit Trail Tab backed by /api/v1/admin/audit-logs */
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-pro-mono text-[11px] font-medium uppercase tracking-wider text-[#0F5257]">
                  <History className="size-3.5" /> Security &amp; Compliance
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0A2540]">Immutable Audit Trail</h1>
                <p className="mt-1 text-sm text-[#475569]">
                  Every admin sign-in, document view/review, registration decision, and outbound email recorded in PostgreSQL.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadAuditLogs()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0A2540] hover:bg-[#F8FAFC]"
              >
                <RefreshCw className={`size-3.5 ${auditLoading ? 'animate-spin' : ''}`} /> Refresh Logs
              </button>
            </div>

            {auditErr && (
              <div className="flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C]">
                <AlertCircle className="size-4 shrink-0" />
                <span>{auditErr}</span>
              </div>
            )}

            <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="border-b border-[#E2E8F0] px-5 py-3.5">
                <h2 className="text-sm font-semibold text-[#0A2540]">Latest {auditLogs.length} Audit Events</h2>
              </div>
              {auditLoading && auditLogs.length === 0 ? (
                <div className="px-5 py-10 text-center text-xs text-[#64748B]">Loading audit trail…</div>
              ) : auditLogs.length === 0 ? (
                <div className="px-5 py-10 text-center text-xs text-[#64748B]">No audit events recorded yet.</div>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {auditLogs.map((ev) => (
                    <div key={ev.id} className="px-5 py-3 text-xs flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-pro-mono font-semibold text-[#0F5257]">{ev.action}</span>
                          <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-medium text-[#334155]">
                            {ev.actor_email || ev.actor_role}
                          </span>
                          <span className="text-[#64748B]">
                            → {ev.target_type}
                            {ev.target_id ? ` (${ev.target_id.slice(0, 8)})` : ''}
                          </span>
                        </div>
                        {ev.reason && <p className="text-[#475569]">Reason: {ev.reason}</p>}
                      </div>
                      <span className="font-pro-mono text-[11px] text-[#64748B] shrink-0">
                        {new Date(ev.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
