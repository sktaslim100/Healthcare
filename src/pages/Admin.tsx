import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  Cross,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {type FormEvent, useCallback, useEffect, useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';

type AuthMode = 'checking' | 'setup_required' | 'login_ready';
type ActiveTab = 'appointments' | 'enquiries';
type AppointmentStatus = 'pending_confirmation' | 'confirmed' | 'completed' | 'cancelled';

interface AppointmentRecord {
  id: string;
  reference_code: string;
  patient_name: string;
  mobile: string;
  email: string;
  age: number;
  gender: string;
  speciality: string;
  doctor: string;
  preferred_date: string;
  preferred_time: string;
  consultation_type: 'in-person' | 'online';
  reason: string;
  consent_given: boolean;
  status: AppointmentStatus;
  submitted_at: string;
}

interface EnquiryRecord {
  id: string;
  reference_code: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  submitted_at: string;
}

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending_confirmation: 'Pending Confirmation',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const STATUS_DOT_CLASSES: Record<AppointmentStatus, string> = {
  pending_confirmation: 'bg-amber-500',
  confirmed: 'bg-[#0878C9]',
  completed: 'bg-[#16A085]',
  cancelled: 'bg-slate-400',
};

const REQUIRED_SCHEMA_GRANTS_SQL = `-- Run in Supabase SQL Editor to enable Admin Dashboard access & admin account storage
grant usage on schema public to anon, authenticated, service_role;
grant all on public.hospital_appointments to service_role;
grant all on public.hospital_enquiries to service_role;

create table if not exists public.hospital_admin_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

grant all on public.hospital_admin_users to service_role;
alter table public.hospital_admin_users enable row level security;`;

function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

function formatDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

export default function Admin() {
  const [authMode, setAuthMode] = useState<AuthMode>('checking');
  const [authSource, setAuthSource] = useState<'env' | 'database' | 'none'>('none');
  const [adminDbConfigured, setAdminDbConfigured] = useState<boolean>(true);
  const [authBannerError, setAuthBannerError] = useState<string>('');

  // In-memory only session token (never persisted to localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>('');

  // Setup / Login form state
  const [usernameInput, setUsernameInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authSubmitting, setAuthSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');

  // Dashboard data state
  const [activeTab, setActiveTab] = useState<ActiveTab>('appointments');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string>('');
  const [schemaRequired, setSchemaRequired] = useState<boolean>(false);
  const [copiedSql, setCopiedSql] = useState<boolean>(false);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [specialityFilter, setSpecialityFilter] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string>('');

  // Detail modal
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentRecord | null>(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);

  const loadAuthState = useCallback(async () => {
    setAuthMode('checking');
    setAuthBannerError('');
    try {
      const res = await fetch('/api/admin/auth-state', {cache: 'no-store'});
      const json = (await res.json()) as {
        success?: boolean;
        mode?: 'login_ready' | 'setup_required';
        source?: 'env' | 'database' | 'none';
        adminDbConfigured?: boolean;
        message?: string;
      };
      if (!res.ok || !json.success || !json.mode) {
        setAuthMode('login_ready');
        setAuthBannerError(json.message || 'Unable to verify admin setup status.');
        return;
      }
      setAuthMode(json.mode);
      setAuthSource(json.source ?? 'none');
      setAdminDbConfigured(json.adminDbConfigured ?? false);
    } catch {
      setAuthMode('login_ready');
      setAuthBannerError('Network error while contacting the hospital server.');
    }
  }, []);

  useEffect(() => {
    void loadAuthState();
  }, [loadAuthState]);

  const fetchDashboardData = useCallback(
    async (activeToken: string) => {
      setLoadingData(true);
      setDataError('');
      setSchemaRequired(false);

      try {
        const headers = {Authorization: `Bearer ${activeToken}`};
        const [aptRes, enqRes] = await Promise.all([
          fetch('/api/admin/appointments', {headers, cache: 'no-store'}),
          fetch('/api/admin/enquiries', {headers, cache: 'no-store'}),
        ]);

        if (aptRes.status === 401 || enqRes.status === 401) {
          setToken(null);
          setAdminUsername('');
          setAppointments([]);
          setEnquiries([]);
          setAuthError('Your admin session expired. Please sign in again.');
          void loadAuthState();
          return;
        }

        const aptJson = (await aptRes.json()) as {
          success?: boolean;
          appointments?: AppointmentRecord[];
          schemaRequired?: boolean;
          message?: string;
        };
        const enqJson = (await enqRes.json()) as {
          success?: boolean;
          enquiries?: EnquiryRecord[];
          schemaRequired?: boolean;
          message?: string;
        };

        if (!aptRes.ok || !aptJson.success) {
          setSchemaRequired(Boolean(aptJson.schemaRequired));
          setDataError(aptJson.message || 'Could not load appointment bookings.');
          return;
        }

        setAppointments(aptJson.appointments ?? []);
        if (enqRes.ok && enqJson.success) {
          setEnquiries(enqJson.enquiries ?? []);
        } else if (enqJson.schemaRequired) {
          setSchemaRequired(true);
          setDataError(enqJson.message || 'Database schema update needed for enquiries.');
        }
      } catch {
        setDataError('Unable to reach the server to load booking records.');
      } finally {
        setLoadingData(false);
      }
    },
    [loadAuthState],
  );

  useEffect(() => {
    if (token) {
      void fetchDashboardData(token);
    }
  }, [token, fetchDashboardData]);

  async function handleSetupSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError('');

    const cleanUsername = usernameInput.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,40}$/.test(cleanUsername)) {
      setAuthError('Username must be 3–40 characters using letters, numbers, dots, underscores, or hyphens.');
      return;
    }
    if (passwordInput.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match. Please re-enter carefully.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: cleanUsername, password: passwordInput}),
      });
      const json = (await res.json()) as {
        success?: boolean;
        token?: string;
        username?: string;
        message?: string;
      };
      if (!res.ok || !json.success) {
        setAuthError(json.message || 'Could not create admin account.');
        if (res.status === 409) {
          void loadAuthState();
        }
        return;
      }

      setPasswordInput('');
      setConfirmPasswordInput('');

      if (json.token && json.username) {
        setAdminUsername(json.username);
        setToken(json.token);
        setAuthMode('login_ready');
      } else {
        await loadAuthState();
      }
    } catch {
      setAuthError('Network error while creating admin credentials.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError('');

    if (!usernameInput.trim() || !passwordInput) {
      setAuthError('Please enter both your admin username and password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: usernameInput.trim(), password: passwordInput}),
      });
      const json = (await res.json()) as {
        success?: boolean;
        token?: string;
        username?: string;
        message?: string;
      };
      if (!res.ok || !json.success || !json.token) {
        setAuthError(json.message || 'Invalid username or password.');
        return;
      }

      setPasswordInput('');
      setAdminUsername(json.username || usernameInput.trim());
      setToken(json.token);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleSignOut() {
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: {Authorization: `Bearer ${token}`},
        });
      } catch {
        // Proceed with client memory wipe even on network failure
      }
    }
    setToken(null);
    setAdminUsername('');
    setAppointments([]);
    setEnquiries([]);
    setSelectedAppointment(null);
    setSelectedEnquiry(null);
    setAuthError('');
    void loadAuthState();
  }

  async function handleStatusChange(id: string, nextStatus: AppointmentStatus) {
    if (!token) return;
    setUpdatingId(id);
    setStatusFeedback('');
    try {
      const res = await fetch(`/api/admin/appointments/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({status: nextStatus}),
      });

      if (res.status === 401) {
        setToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }

      const json = (await res.json()) as {success?: boolean; message?: string; schemaRequired?: boolean};
      if (!res.ok || !json.success) {
        if (json.schemaRequired) setSchemaRequired(true);
        setDataError(json.message || 'Failed to update appointment status.');
        return;
      }

      setAppointments((prev) => prev.map((item) => (item.id === id ? {...item, status: nextStatus} : item)));
      setSelectedAppointment((prev) => (prev && prev.id === id ? {...prev, status: nextStatus} : prev));
      setStatusFeedback(`Updated status to "${STATUS_LABELS[nextStatus]}".`);
    } catch {
      setDataError('Network error while updating appointment status.');
    } finally {
      setUpdatingId(null);
    }
  }

  const specialities = useMemo(() => {
    const unique = Array.from(new Set(appointments.map((a) => a.speciality).filter(Boolean)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (specialityFilter !== 'all' && item.speciality !== specialityFilter) return false;
      if (!q) return true;
      return (
        item.reference_code.toLowerCase().includes(q) ||
        item.patient_name.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.doctor.toLowerCase().includes(q) ||
        item.speciality.toLowerCase().includes(q)
      );
    });
  }, [appointments, searchQuery, statusFilter, specialityFilter]);

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return enquiries;
    return enquiries.filter(
      (item) =>
        item.reference_code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q),
    );
  }, [enquiries, searchQuery]);

  const stats = useMemo(() => {
    let pending = 0;
    let confirmed = 0;
    let completed = 0;
    for (const apt of appointments) {
      if (apt.status === 'pending_confirmation') pending += 1;
      else if (apt.status === 'confirmed') confirmed += 1;
      else if (apt.status === 'completed') completed += 1;
    }
    return {
      total: appointments.length,
      pending,
      confirmed,
      completed,
    };
  }, [appointments]);

  function handleExportCsv() {
    if (activeTab === 'appointments') {
      if (filteredAppointments.length === 0) return;
      const headers = [
        'Reference Code',
        'Patient Name',
        'Mobile',
        'Email',
        'Age',
        'Gender',
        'Speciality',
        'Preferred Doctor',
        'Preferred Date',
        'Preferred Time',
        'Consultation Type',
        'Status',
        'Reason for Visit',
        'Submitted At',
      ];
      const rows = filteredAppointments.map((a) =>
        [
          a.reference_code,
          a.patient_name,
          a.mobile,
          a.email,
          a.age,
          a.gender,
          a.speciality,
          a.doctor,
          a.preferred_date,
          a.preferred_time,
          a.consultation_type,
          STATUS_LABELS[a.status] || a.status,
          a.reason,
          a.submitted_at,
        ]
          .map(sanitizeCsvCell)
          .join(','),
      );
      const csvContent = [headers.map(sanitizeCsvCell).join(','), ...rows].join('\r\n');
      const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `st-judes-appointments-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return;
    }

    if (filteredEnquiries.length === 0) return;
    const headers = ['Reference Code', 'Name', 'Email', 'Phone', 'Subject', 'Message', 'Submitted At'];
    const rows = filteredEnquiries.map((q) =>
      [q.reference_code, q.name, q.email, q.phone, q.subject, q.message, q.submitted_at]
        .map(sanitizeCsvCell)
        .join(','),
    );
    const csvContent = [headers.map(sanitizeCsvCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `st-judes-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleCopyGrantsSql() {
    try {
      await navigator.clipboard.writeText(REQUIRED_SCHEMA_GRANTS_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setCopiedSql(false);
    }
  }

  // Unauthenticated View (First-Run Setup or Sign In)
  if (!token) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] text-[#172B4D] flex flex-col">
        <SeoHead
          title={`Staff Admin Portal | ${HOSPITAL_CONFIG.shortName}`}
          description="Authorized hospital staff console for managing patient appointment bookings and enquiries."
          path="/admin"
        />

        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-[#0878C9] text-white flex items-center justify-center shrink-0">
              <Cross className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <span className="font-display text-base font-bold text-[#172B4D] block leading-tight">
                {HOSPITAL_CONFIG.shortName}
              </span>
              <span className="text-xs text-slate-500 block">Staff Administration</span>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0878C9] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Return to Website
          </Link>
        </header>

        <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
            {authMode === 'checking' && (
              <div className="py-10 text-center space-y-3">
                <RefreshCw className="w-7 h-7 text-[#0878C9] animate-spin mx-auto" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-600">Checking admin portal status...</p>
              </div>
            )}

            {authMode !== 'checking' && (
              <>
                <div className="mb-6">
                  <div className="w-11 h-11 rounded-xl bg-[#0878C9]/10 text-[#0878C9] flex items-center justify-center mb-4">
                    {authMode === 'setup_required' ? (
                      <UserPlus className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Lock className="w-5 h-5" aria-hidden="true" />
                    )}
                  </div>
                  <h1 className="font-display text-2xl font-bold text-[#172B4D]">
                    {authMode === 'setup_required' ? 'Create Admin Credentials' : 'Staff Admin Sign In'}
                  </h1>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {authMode === 'setup_required'
                      ? 'Set up the primary hospital administrator username and password to access patient booking records.'
                      : 'Sign in with your administrator credentials to view appointment bookings and patient enquiries.'}
                  </p>
                </div>

                {authBannerError && (
                  <div
                    role="alert"
                    className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{authBannerError}</span>
                  </div>
                )}

                {authError && (
                  <div
                    role="alert"
                    className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{authError}</span>
                  </div>
                )}

                {authMode === 'setup_required' ? (
                  <form onSubmit={handleSetupSubmit} className="space-y-4" noValidate>
                    <div>
                      <label htmlFor="admin-setup-username" className="block text-sm font-semibold text-[#172B4D] mb-1.5">
                        Admin Username
                      </label>
                      <input
                        id="admin-setup-username"
                        type="text"
                        autoComplete="username"
                        required
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        placeholder="e.g. hospital.admin"
                        className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9]"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        3–40 characters: lowercase letters, numbers, dots, underscores, or hyphens.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="admin-setup-password" className="block text-sm font-semibold text-[#172B4D] mb-1.5">
                        Create Password
                      </label>
                      <div className="relative">
                        <input
                          id="admin-setup-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-slate-300 bg-white text-sm text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-[#172B4D]"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-setup-confirm" className="block text-sm font-semibold text-[#172B4D] mb-1.5">
                        Confirm Password
                      </label>
                      <input
                        id="admin-setup-confirm"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authSubmitting}
                      className="w-full h-11 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] disabled:opacity-60 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      {authSubmitting ? 'Creating Admin Account...' : 'Create Username & Password'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                    <div>
                      <label htmlFor="admin-login-username" className="block text-sm font-semibold text-[#172B4D] mb-1.5">
                        Username
                      </label>
                      <input
                        id="admin-login-username"
                        type="text"
                        autoComplete="username"
                        required
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        placeholder="Enter admin username"
                        className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9]"
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-login-password" className="block text-sm font-semibold text-[#172B4D] mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="admin-login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          placeholder="Enter password"
                          className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-slate-300 bg-white text-sm text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-[#172B4D]"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={authSubmitting}
                      className="w-full h-11 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] disabled:opacity-60 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      {authSubmitting ? 'Signing In...' : 'Sign In to Dashboard'}
                    </button>
                  </form>
                )}

                <div className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                  {authSource === 'env' ? (
                    <p>Managed via environment secrets (`ADMIN_USERNAME` / `ADMIN_PASSWORD`).</p>
                  ) : (
                    <p>
                      You can also configure fixed credentials anytime using `ADMIN_USERNAME` and `ADMIN_PASSWORD` in{' '}
                      <span className="font-medium text-slate-700">Settings → Secrets</span>.
                    </p>
                  )}
                  {!adminDbConfigured && (
                    <p className="text-amber-700 font-medium">
                      Note: `SUPABASE_SERVICE_ROLE_KEY` is required in Secrets to read patient records from Supabase.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard Workspace
  return (
    <div className="min-h-screen bg-[#F5F8FC] text-[#172B4D] flex flex-col lg:flex-row">
      <SeoHead
        title={`Appointment Console | ${HOSPITAL_CONFIG.shortName}`}
        description="Authorized hospital staff console for managing patient appointment bookings and enquiries."
        path="/admin"
      />

      {/* Left Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col shrink-0">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-lg bg-[#0878C9] text-white flex items-center justify-center shrink-0">
            <Cross className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="font-display text-sm font-bold text-[#172B4D] block truncate">
              {HOSPITAL_CONFIG.shortName}
            </span>
            <span className="text-xs text-slate-500 block">Admin Console</span>
          </div>
        </div>

        <nav aria-label="Admin sections" className="p-3 flex lg:flex-col gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('appointments')}
            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-[#0878C9]/10 text-[#0878C9]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#172B4D]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
              Appointments
            </span>
            <span className="text-xs font-semibold tabular-nums text-slate-500">{appointments.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('enquiries')}
            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'enquiries'
                ? 'bg-[#0878C9]/10 text-[#0878C9]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#172B4D]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
              General Enquiries
            </span>
            <span className="text-xs font-semibold tabular-nums text-slate-500">{enquiries.length}</span>
          </button>
        </nav>

        <div className="mt-auto p-4 border-t border-slate-200 hidden lg:block space-y-3">
          <div className="text-xs">
            <span className="text-slate-500 block">Signed in as</span>
            <span className="font-semibold text-[#172B4D] truncate block mt-0.5">{adminUsername}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-[#172B4D] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Hospital Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 transition-colors text-left cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Admin Console / {activeTab === 'appointments' ? 'Appointments' : 'General Enquiries'}</div>
            <h1 className="font-display text-lg font-bold text-[#172B4D] truncate">
              {activeTab === 'appointments' ? 'Patient Appointment Bookings' : 'Patient & General Enquiries'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void fetchDashboardData(token)}
              disabled={loadingData}
              className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-[#172B4D] transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={
                activeTab === 'appointments' ? filteredAppointments.length === 0 : filteredEnquiries.length === 0
              }
              className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="lg:hidden inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
          {/* Actionable Database Grants / Schema Notice */}
          {(dataError || schemaRequired) && (
            <div
              role="alert"
              className="bg-white border border-amber-300 rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <h2 className="font-display text-base font-bold text-[#172B4D]">
                    {schemaRequired
                      ? 'One-Time Supabase SQL Permission Needed to View Saved Forms'
                      : 'Unable to Load Records'}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {schemaRequired
                      ? 'Your Supabase tables exist, but the server admin key does not yet have read permission on hospital_appointments and hospital_enquiries. Run the SQL below in your Supabase SQL Editor once, then click Refresh.'
                      : dataError}
                  </p>
                </div>
              </div>

              {schemaRequired && (
                <div className="pt-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Supabase Dashboard → SQL Editor → New Query → Paste & Run:
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyGrantsSql}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#172B4D] cursor-pointer"
                      >
                        {copiedSql ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#16A085]" />
                            Copied SQL
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy SQL
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void fetchDashboardData(token)}
                        disabled={loadingData}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0878C9] hover:bg-[#0662A6] text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                        I Ran the SQL — Refresh Now
                      </button>
                    </div>
                  </div>
                  <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs overflow-x-auto leading-relaxed">
                    {REQUIRED_SCHEMA_GRANTS_SQL}
                  </pre>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Note: Only bookings saved after the <code className="font-mono">hospital_appointments</code> table
                    was created will appear here (earlier test submissions that failed or showed{' '}
                    <code className="font-mono">APT-CONFIRMED</code> before the database connection was repaired were not
                    stored in Supabase).
                  </p>
                </div>
              )}
            </div>
          )}

          {statusFeedback && (
            <div className="bg-white border border-[#16A085]/40 rounded-xl px-4 py-3 text-sm text-[#172B4D] flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A085]" aria-hidden="true" />
                {statusFeedback}
              </span>
              <button
                type="button"
                onClick={() => setStatusFeedback('')}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Appointments View */}
          {!schemaRequired && !dataError && activeTab === 'appointments' && (
            <>
              {/* KPI Summary Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Total Bookings</span>
                    <Calendar className="w-4 h-4 text-[#0878C9]" aria-hidden="true" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#172B4D] tabular-nums mt-2">{stats.total}</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Pending Confirmation</span>
                    <Clock className="w-4 h-4 text-amber-500" aria-hidden="true" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#172B4D] tabular-nums mt-2">{stats.pending}</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Confirmed</span>
                    <CheckCircle2 className="w-4 h-4 text-[#0878C9]" aria-hidden="true" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#172B4D] tabular-nums mt-2">{stats.confirmed}</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Completed</span>
                    <ShieldCheck className="w-4 h-4 text-[#16A085]" aria-hidden="true" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#172B4D] tabular-nums mt-2">{stats.completed}</p>
                </div>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by patient name, reference code, phone, email, or doctor..."
                      aria-label="Search appointments"
                      className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-slate-300 text-sm text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9]"
                    />
                  </div>

                  <div className="w-full md:w-64">
                    <select
                      value={specialityFilter}
                      onChange={(e) => setSpecialityFilter(e.target.value)}
                      aria-label="Filter by speciality"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9]"
                    >
                      <option value="all">All Specialities</option>
                      {specialities.map((spec) => (
                        <option key={spec} value={spec}>
                          {spec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Status Filter Segmented Bar (no rounded-full pills) */}
                <div className="flex flex-wrap gap-1.5 pt-1" role="tablist" aria-label="Filter by booking status">
                  {(
                    [
                      {id: 'all', label: 'All Bookings'},
                      {id: 'pending_confirmation', label: 'Pending'},
                      {id: 'confirmed', label: 'Confirmed'},
                      {id: 'completed', label: 'Completed'},
                      {id: 'cancelled', label: 'Cancelled'},
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={statusFilter === tab.id}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        statusFilter === tab.id
                          ? 'bg-[#172B4D] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#172B4D]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Appointments Table */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {loadingData && appointments.length === 0 ? (
                  <div className="p-6 space-y-3">
                    {[1, 2, 3, 4].map((row) => (
                      <div key={row} className="h-14 rounded-lg bg-slate-100 animate-pulse" />
                    ))}
                  </div>
                ) : filteredAppointments.length === 0 ? (
                  <div className="py-14 px-6 text-center">
                    <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-[#172B4D]">
                      {appointments.length === 0
                        ? 'No appointment requests recorded yet'
                        : 'No appointments match your current filter'}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                      {appointments.length === 0
                        ? 'Bookings submitted from the public appointment form will appear here automatically.'
                        : 'Try clearing your search text or selecting a different status filter.'}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                          <th className="py-3.5 px-4">Reference</th>
                          <th className="py-3.5 px-4">Patient</th>
                          <th className="py-3.5 px-4">Speciality & Doctor</th>
                          <th className="py-3.5 px-4">Preferred Slot</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {filteredAppointments.map((apt) => (
                          <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-4 align-top whitespace-nowrap">
                              <span className="font-mono text-xs font-semibold text-[#172B4D] tabular-nums block">
                                {apt.reference_code}
                              </span>
                              <span className="text-xs text-slate-500 tabular-nums block mt-0.5">
                                {formatDateTime(apt.submitted_at)}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 align-top">
                              <div className="font-semibold text-[#172B4D]">{apt.patient_name}</div>
                              <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                                {apt.age} yrs · {apt.gender}
                              </div>
                              <div className="text-xs text-slate-600 tabular-nums mt-0.5">{apt.mobile}</div>
                            </td>
                            <td className="py-3.5 px-4 align-top">
                              <div className="font-medium text-[#172B4D]">{apt.speciality}</div>
                              <div className="text-xs text-slate-500 mt-0.5">{apt.doctor}</div>
                            </td>
                            <td className="py-3.5 px-4 align-top whitespace-nowrap tabular-nums">
                              <div className="font-medium text-[#172B4D]">{apt.preferred_date}</div>
                              <div className="text-xs text-slate-500 mt-0.5">{apt.preferred_time}</div>
                              <div className="text-xs text-[#0878C9] font-medium mt-0.5 capitalize">
                                {apt.consultation_type === 'online' ? 'Online Video' : 'In-Person'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 align-top whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT_CLASSES[apt.status] || 'bg-slate-400'}`}
                                  aria-hidden="true"
                                />
                                <select
                                  value={apt.status}
                                  disabled={updatingId === apt.id}
                                  onChange={(e) =>
                                    void handleStatusChange(apt.id, e.target.value as AppointmentStatus)
                                  }
                                  aria-label={`Update status for ${apt.patient_name}`}
                                  className="h-8 px-2.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9] disabled:opacity-60 cursor-pointer"
                                >
                                  <option value="pending_confirmation">Pending Confirmation</option>
                                  <option value="confirmed">Confirmed</option>
                                  <option value="completed">Completed</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedAppointment(apt)}
                                className="px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-[#172B4D] transition-colors cursor-pointer"
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Enquiries View */}
          {!schemaRequired && !dataError && activeTab === 'enquiries' && (
            <>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="relative max-w-xl">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search enquiries by name, reference, email, phone, or subject..."
                    aria-label="Search enquiries"
                    className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-slate-300 text-sm text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9]"
                  />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {loadingData && enquiries.length === 0 ? (
                  <div className="p-6 space-y-3">
                    {[1, 2, 3].map((row) => (
                      <div key={row} className="h-14 rounded-lg bg-slate-100 animate-pulse" />
                    ))}
                  </div>
                ) : filteredEnquiries.length === 0 ? (
                  <div className="py-14 px-6 text-center">
                    <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-[#172B4D]">
                      {enquiries.length === 0 ? 'No general enquiries yet' : 'No enquiries match your search'}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Messages submitted through the Contact Us page will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                          <th className="py-3.5 px-4">Reference</th>
                          <th className="py-3.5 px-4">Sender</th>
                          <th className="py-3.5 px-4">Subject & Message</th>
                          <th className="py-3.5 px-4 text-right">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {filteredEnquiries.map((enq) => (
                          <tr key={enq.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-4 align-top whitespace-nowrap">
                              <span className="font-mono text-xs font-semibold text-[#172B4D] tabular-nums block">
                                {enq.reference_code}
                              </span>
                              <span className="text-xs text-slate-500 tabular-nums block mt-0.5">
                                {formatDateTime(enq.submitted_at)}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 align-top">
                              <div className="font-semibold text-[#172B4D]">{enq.name}</div>
                              <div className="text-xs text-slate-600 tabular-nums mt-0.5">{enq.phone}</div>
                              <div className="text-xs text-slate-500 mt-0.5">{enq.email}</div>
                            </td>
                            <td className="py-3.5 px-4 align-top max-w-md">
                              <div className="font-medium text-[#172B4D]">{enq.subject}</div>
                              <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{enq.message}</p>
                            </td>
                            <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedEnquiry(enq)}
                                className="px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-[#172B4D] transition-colors cursor-pointer"
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Appointment Detail Modal */}
      {selectedAppointment && (
        <div
          className="fixed inset-0 z-50 bg-[#172B4D]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Appointment Booking Details"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <span className="font-mono text-xs font-semibold text-[#0878C9] tabular-nums">
                  {selectedAppointment.reference_code}
                </span>
                <h2 className="font-display text-xl font-bold text-[#172B4D] mt-0.5">
                  {selectedAppointment.patient_name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  Submitted {formatDateTime(selectedAppointment.submitted_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                aria-label="Close appointment details"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Age & Gender</span>
                  <span className="font-medium text-[#172B4D] tabular-nums">
                    {selectedAppointment.age} years · {selectedAppointment.gender}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Consultation Type</span>
                  <span className="font-medium text-[#172B4D]">
                    {selectedAppointment.consultation_type === 'online' ? 'Online Video Consultation' : 'In-Person Visit'}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Mobile Number</span>
                  <a
                    href={`tel:${selectedAppointment.mobile}`}
                    className="inline-flex items-center gap-1.5 font-medium text-[#0878C9] hover:underline tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    {selectedAppointment.mobile}
                  </a>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Email Address</span>
                  <a
                    href={`mailto:${selectedAppointment.email}`}
                    className="inline-flex items-center gap-1.5 font-medium text-[#0878C9] hover:underline break-all"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {selectedAppointment.email}
                  </a>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Speciality</span>
                  <span className="font-medium text-[#172B4D]">{selectedAppointment.speciality}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Preferred Doctor</span>
                  <span className="font-medium text-[#172B4D]">{selectedAppointment.doctor}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Preferred Date</span>
                  <span className="font-medium text-[#172B4D] tabular-nums">{selectedAppointment.preferred_date}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Preferred Time</span>
                  <span className="font-medium text-[#172B4D] tabular-nums">{selectedAppointment.preferred_time}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-500 block mb-1.5">Reason for Visit</span>
                <p className="text-[#172B4D] leading-relaxed whitespace-pre-wrap bg-slate-50 rounded-lg p-3.5 border border-slate-200/70">
                  {selectedAppointment.reason}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <label htmlFor="modal-status-select" className="text-xs font-semibold text-slate-500 block mb-1">
                    Booking Status
                  </label>
                  <select
                    id="modal-status-select"
                    value={selectedAppointment.status}
                    disabled={updatingId === selectedAppointment.id}
                    onChange={(e) =>
                      void handleStatusChange(selectedAppointment.id, e.target.value as AppointmentStatus)
                    }
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#0878C9]/30 focus:border-[#0878C9]"
                  >
                    <option value="pending_confirmation">Pending Confirmation</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedAppointment(null)}
                  className="h-9 px-4 rounded-lg bg-[#172B4D] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enquiry Detail Modal */}
      {selectedEnquiry && (
        <div
          className="fixed inset-0 z-50 bg-[#172B4D]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enquiry Details"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <span className="font-mono text-xs font-semibold text-[#0878C9] tabular-nums">
                  {selectedEnquiry.reference_code}
                </span>
                <h2 className="font-display text-xl font-bold text-[#172B4D] mt-0.5">{selectedEnquiry.subject}</h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  Submitted {formatDateTime(selectedEnquiry.submitted_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close enquiry details"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Sender Name</span>
                  <span className="font-medium text-[#172B4D]">{selectedEnquiry.name}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Phone</span>
                  <a
                    href={`tel:${selectedEnquiry.phone}`}
                    className="font-medium text-[#0878C9] hover:underline tabular-nums"
                  >
                    {selectedEnquiry.phone}
                  </a>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-500 block">Email Address</span>
                  <a
                    href={`mailto:${selectedEnquiry.email}`}
                    className="font-medium text-[#0878C9] hover:underline break-all"
                  >
                    {selectedEnquiry.email}
                  </a>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-500 block mb-1.5">Message</span>
                <p className="text-[#172B4D] leading-relaxed whitespace-pre-wrap bg-slate-50 rounded-lg p-3.5 border border-slate-200/70">
                  {selectedEnquiry.message}
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  className="h-9 px-4 rounded-lg bg-[#172B4D] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
