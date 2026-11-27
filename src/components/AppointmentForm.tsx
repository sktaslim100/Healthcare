import {AlertCircle, CheckCircle2, Loader2, MessageCircle} from 'lucide-react';
import {type FormEvent, useEffect, useMemo, useState} from 'react';
import {DOCTORS_DIRECTORY, MEDICAL_SERVICES} from '../data/healthcareData';
import {buildWhatsAppUrl, formatWhatsAppAppointmentMessage} from '../utils/whatsapp';

interface AppointmentFormProps {
  initialSpeciality?: string;
  initialDoctor?: string;
}

interface FormState {
  patientName: string;
  mobile: string;
  email: string;
  age: string;
  gender: string;
  speciality: string;
  doctor: string;
  preferredDate: string;
  preferredTime: string;
  consultationType: 'in-person' | 'online';
  reason: string;
  consent: boolean;
}

interface SubmittedReceipt {
  referenceCode: string;
  payload: FormState;
}

const TIME_SLOTS = [
  '09:00 AM – 10:00 AM',
  '10:00 AM – 11:00 AM',
  '11:00 AM – 12:00 PM',
  '12:00 PM – 01:00 PM',
  '02:00 PM – 03:00 PM',
  '03:00 PM – 04:00 PM',
  '04:00 PM – 05:00 PM',
  '05:00 PM – 06:30 PM',
];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AppointmentForm({initialSpeciality = '', initialDoctor = ''}: AppointmentFormProps) {
  const [form, setForm] = useState<FormState>({
    patientName: '',
    mobile: '',
    email: '',
    age: '',
    gender: '',
    speciality: initialSpeciality,
    doctor: initialDoctor,
    preferredDate: '',
    preferredTime: '',
    consultationType: 'in-person',
    reason: '',
    consent: false,
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  useEffect(() => {
    if (initialSpeciality || initialDoctor) {
      setForm((prev) => ({
        ...prev,
        speciality: initialSpeciality || prev.speciality,
        doctor: initialDoctor || prev.doctor,
      }));
    }
  }, [initialSpeciality, initialDoctor]);

  const matchingDoctors = useMemo(() => {
    if (!form.speciality) return DOCTORS_DIRECTORY;
    const filtered = DOCTORS_DIRECTORY.filter(
      (doc) => doc.speciality.toLowerCase() === form.speciality.toLowerCase(),
    );
    return filtered.length > 0 ? filtered : DOCTORS_DIRECTORY;
  }, [form.speciality]);

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (form.patientName.trim().length < 2) errors.patientName = 'Enter the patient full name.';
    const digits = form.mobile.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      errors.mobile = 'Enter a valid mobile number (7–15 digits).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    const ageNum = Number(form.age);
    if (!form.age || !Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
      errors.age = 'Enter a valid age (0–120).';
    }
    if (!form.gender) errors.gender = 'Please select gender.';
    if (!form.speciality) errors.speciality = 'Please select a medical speciality.';
    if (!form.preferredDate) {
      errors.preferredDate = 'Please select a preferred date.';
    } else if (form.preferredDate < getTodayIso()) {
      errors.preferredDate = 'Preferred date cannot be in the past.';
    }
    if (!form.preferredTime) errors.preferredTime = 'Please choose a preferred time slot.';
    if (form.reason.trim().length < 5) {
      errors.reason = 'Please briefly describe the reason for your visit.';
    }
    if (!form.consent) errors.consent = 'Please confirm your consent for appointment coordination.';
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    const errors = validateClient();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          ...form,
          age: Number(form.age),
          doctor: form.doctor || 'First Available Specialist',
        }),
      });
      const rawText = await response.text();
      let data: {
        success?: boolean;
        referenceCode?: string;
        message?: string;
        errors?: Record<string, string>;
      } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }

      if (!response.ok || !data.success || !data.referenceCode) {
        if (data.errors) setFieldErrors(data.errors);
        setSubmitError(
          data.message ||
            `Your request could not be verified by the scheduling server (HTTP ${response.status}). Please try again.`,
        );
        return;
      }

      setReceipt({
        referenceCode: data.referenceCode,
        payload: {...form, doctor: form.doctor || 'First Available Specialist'},
      });
      setForm({
        patientName: '',
        mobile: '',
        email: '',
        age: '',
        gender: '',
        speciality: '',
        doctor: '',
        preferredDate: '',
        preferredTime: '',
        consultationType: 'in-person',
        reason: '',
        consent: false,
      });
      setFieldErrors({});
    } catch {
      setSubmitError('Network error while connecting to our scheduling server. Please try again or call reception.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (receipt) {
    const whatsappMsg = formatWhatsAppAppointmentMessage({
      patientName: receipt.payload.patientName,
      phone: receipt.payload.mobile,
      speciality: receipt.payload.speciality,
      doctor: receipt.payload.doctor,
      preferredDate: receipt.payload.preferredDate,
      preferredTime: receipt.payload.preferredTime,
      reason: receipt.payload.reason,
    });

    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-11 h-11 rounded-full bg-[#16A085]/15 text-[#16A085] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-[#172B4D]">Appointment Request Received</h3>
            <p className="text-sm text-slate-600 mt-1">
              Request Reference: <span className="font-semibold text-[#172B4D] tabular-nums">{receipt.referenceCode}</span>
            </p>
          </div>
        </div>

        <div className="bg-[#F5F8FC] rounded-xl p-4 sm:p-5 border border-slate-200 text-sm text-slate-700 space-y-2 mb-6">
          <p>
            <span className="font-semibold text-[#172B4D]">Patient:</span> {receipt.payload.patientName}
          </p>
          <p>
            <span className="font-semibold text-[#172B4D]">Speciality & Doctor:</span> {receipt.payload.speciality} ·{' '}
            {receipt.payload.doctor}
          </p>
          <p className="tabular-nums">
            <span className="font-semibold text-[#172B4D]">Requested Slot:</span> {receipt.payload.preferredDate} at{' '}
            {receipt.payload.preferredTime} ({receipt.payload.consultationType === 'online' ? 'Online Video' : 'In-Person'})
          </p>
          <p className="text-xs text-slate-600 pt-2 border-t border-slate-200">
            Your appointment request has been securely saved to our hospital scheduling database. Our Patient
            Coordination Desk will contact you by phone or email to confirm final slot availability.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 p-4 mb-6 bg-white">
          <p className="text-sm font-semibold text-[#172B4D] mb-1">Optional: Continue via WhatsApp</p>
          <p className="text-xs text-slate-600 mb-3">
            Note: Sending details through WhatsApp submits a scheduling enquiry only and is not a confirmed medical
            appointment until verified by our coordination desk.
          </p>
          <a
            href={buildWhatsAppUrl(whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A085] hover:bg-[#12826C] text-white text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Send Enquiry on WhatsApp</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setReceipt(null)}
          className="text-sm font-semibold text-[#0878C9] hover:underline"
        >
          Submit another appointment request
        </button>
      </div>
    );
  }

  return (
    <form
      id="appointment-form"
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5"
    >
      <div>
        <h2 className="font-display text-2xl font-bold text-[#172B4D]">Request an Appointment</h2>
        <p className="text-sm text-slate-600 mt-1">
          Complete the form below. Our scheduling team will confirm your consultation time promptly.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="apt-name" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Patient Full Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="apt-name"
            type="text"
            required
            value={form.patientName}
            onChange={(e) => setForm({...form, patientName: e.target.value})}
            placeholder="e.g., Jordan Taylor"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          />
          {fieldErrors.patientName && <p className="text-xs text-rose-600 mt-1">{fieldErrors.patientName}</p>}
        </div>

        <div>
          <label htmlFor="apt-mobile" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Mobile Number <span className="text-rose-600">*</span>
          </label>
          <input
            id="apt-mobile"
            type="tel"
            required
            value={form.mobile}
            onChange={(e) => setForm({...form, mobile: e.target.value})}
            placeholder="+1 (555) 234-5678"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          />
          {fieldErrors.mobile && <p className="text-xs text-rose-600 mt-1">{fieldErrors.mobile}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-1">
          <label htmlFor="apt-email" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Email Address <span className="text-rose-600">*</span>
          </label>
          <input
            id="apt-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({...form, email: e.target.value})}
            placeholder="patient@example.com"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          />
          {fieldErrors.email && <p className="text-xs text-rose-600 mt-1">{fieldErrors.email}</p>}
        </div>

        <div>
          <label htmlFor="apt-age" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Age <span className="text-rose-600">*</span>
          </label>
          <input
            id="apt-age"
            type="number"
            min={0}
            max={120}
            required
            value={form.age}
            onChange={(e) => setForm({...form, age: e.target.value})}
            placeholder="e.g., 34"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          />
          {fieldErrors.age && <p className="text-xs text-rose-600 mt-1">{fieldErrors.age}</p>}
        </div>

        <div>
          <label htmlFor="apt-gender" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Gender <span className="text-rose-600">*</span>
          </label>
          <select
            id="apt-gender"
            required
            value={form.gender}
            onChange={(e) => setForm({...form, gender: e.target.value})}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          >
            <option value="">Select gender</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
          {fieldErrors.gender && <p className="text-xs text-rose-600 mt-1">{fieldErrors.gender}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="apt-speciality" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Medical Speciality <span className="text-rose-600">*</span>
          </label>
          <select
            id="apt-speciality"
            required
            value={form.speciality}
            onChange={(e) => setForm({...form, speciality: e.target.value, doctor: ''})}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          >
            <option value="">Select speciality</option>
            {MEDICAL_SERVICES.map((service) => (
              <option key={service.id} value={service.title}>
                {service.title}
              </option>
            ))}
          </select>
          {fieldErrors.speciality && <p className="text-xs text-rose-600 mt-1">{fieldErrors.speciality}</p>}
        </div>

        <div>
          <label htmlFor="apt-doctor" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Preferred Doctor
          </label>
          <select
            id="apt-doctor"
            value={form.doctor}
            onChange={(e) => setForm({...form, doctor: e.target.value})}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          >
            <option value="">First Available Specialist</option>
            {matchingDoctors.map((doc) => (
              <option key={doc.id} value={doc.name}>
                {doc.name} ({doc.speciality})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="apt-date" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Preferred Date <span className="text-rose-600">*</span>
          </label>
          <input
            id="apt-date"
            type="date"
            min={getTodayIso()}
            required
            value={form.preferredDate}
            onChange={(e) => setForm({...form, preferredDate: e.target.value})}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          />
          {fieldErrors.preferredDate && <p className="text-xs text-rose-600 mt-1">{fieldErrors.preferredDate}</p>}
        </div>

        <div>
          <label htmlFor="apt-time" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Preferred Time <span className="text-rose-600">*</span>
          </label>
          <select
            id="apt-time"
            required
            value={form.preferredTime}
            onChange={(e) => setForm({...form, preferredTime: e.target.value})}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm tabular-nums focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          >
            <option value="">Select time slot</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          {fieldErrors.preferredTime && <p className="text-xs text-rose-600 mt-1">{fieldErrors.preferredTime}</p>}
        </div>

        <div>
          <span className="block text-sm font-medium text-[#172B4D] mb-1.5">Consultation Type</span>
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#F5F8FC] rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setForm({...form, consultationType: 'in-person'})}
              className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors ${
                form.consultationType === 'in-person'
                  ? 'bg-white text-[#0878C9] shadow-xs'
                  : 'text-slate-600 hover:text-[#172B4D]'
              }`}
            >
              In-Person
            </button>
            <button
              type="button"
              onClick={() => setForm({...form, consultationType: 'online'})}
              className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors ${
                form.consultationType === 'online'
                  ? 'bg-white text-[#0878C9] shadow-xs'
                  : 'text-slate-600 hover:text-[#172B4D]'
              }`}
            >
              Online Video
            </button>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="apt-reason" className="block text-sm font-medium text-[#172B4D] mb-1.5">
          Brief Reason for Visit <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="apt-reason"
          rows={3}
          required
          value={form.reason}
          onChange={(e) => setForm({...form, reason: e.target.value})}
          placeholder="Briefly mention your symptoms, follow-up need, or health checkup request..."
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
        />
        {fieldErrors.reason && <p className="text-xs text-rose-600 mt-1">{fieldErrors.reason}</p>}
      </div>

      <div>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={form.consent}
            onChange={(e) => setForm({...form, consent: e.target.checked})}
            className="mt-1 w-4 h-4 rounded border-slate-300 text-[#0878C9] focus:ring-[#0878C9]"
          />
          <span className="text-xs text-slate-600 leading-relaxed">
            I consent to {`St. Jude's Multi-Speciality Hospital`} processing my contact and scheduling details to
            coordinate this appointment. I understand this form is for non-emergency visits only.
          </span>
        </label>
        {fieldErrors.consent && <p className="text-xs text-rose-600 mt-1">{fieldErrors.consent}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        <span>{isSubmitting ? 'Submitting Request...' : 'Submit Appointment Request'}</span>
      </button>
    </form>
  );
}
