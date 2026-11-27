import {AlertCircle, CheckCircle2, Loader2} from 'lucide-react';
import {type FormEvent, useState} from 'react';

export default function ContactForm() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.phone.replace(/\D/g, '').length < 7) next.phone = 'Enter a valid phone number.';
    if (form.subject.trim().length < 3) next.subject = 'Please enter an enquiry subject.';
    if (form.message.trim().length < 10) next.message = 'Please enter at least 10 characters.';
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    const clientErrors = validate();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(form),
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
        if (data.errors) setErrors(data.errors);
        setSubmitError(
          data.message || `Server returned an unexpected response (HTTP ${response.status}). Please try again.`,
        );
        return;
      }

      setReferenceCode(data.referenceCode);
      setForm({name: '', email: '', phone: '', subject: '', message: ''});
      setErrors({});
    } catch {
      setSubmitError('Network error while submitting your enquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (referenceCode) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#16A085]/15 text-[#16A085] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-[#172B4D]">Enquiry Submitted</h3>
            <p className="text-sm text-slate-600 mt-1">
              Reference: <span className="font-semibold text-[#172B4D] tabular-nums">{referenceCode}</span>
            </p>
          </div>
        </div>
        <p className="text-sm text-slate-600 mb-4">
          Thank you for reaching out. Our patient relations team will review your message and respond within one
          business day.
        </p>
        <button
          type="button"
          onClick={() => setReferenceCode(null)}
          className="text-sm font-semibold text-[#0878C9] hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4"
    >
      <div>
        <h2 className="font-display text-2xl font-bold text-[#172B4D]">General Enquiry</h2>
        <p className="text-sm text-slate-600 mt-1">
          Questions about billing, medical records, visiting hours, or diagnostic preparation? Write to us.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-name" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Your Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="enq-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({...form, name: e.target.value})}
            placeholder="Full name"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          />
          {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="enq-phone" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Phone Number <span className="text-rose-600">*</span>
          </label>
          <input
            id="enq-phone"
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({...form, phone: e.target.value})}
            placeholder="+1 (555) 234-5678"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          />
          {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-email" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Email Address <span className="text-rose-600">*</span>
          </label>
          <input
            id="enq-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({...form, email: e.target.value})}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          />
          {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="enq-subject" className="block text-sm font-medium text-[#172B4D] mb-1.5">
            Subject <span className="text-rose-600">*</span>
          </label>
          <input
            id="enq-subject"
            type="text"
            required
            value={form.subject}
            onChange={(e) => setForm({...form, subject: e.target.value})}
            placeholder="e.g., Diagnostic test preparation"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
          />
          {errors.subject && <p className="text-xs text-rose-600 mt-1">{errors.subject}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className="block text-sm font-medium text-[#172B4D] mb-1.5">
          Message <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="enq-message"
          rows={4}
          required
          value={form.message}
          onChange={(e) => setForm({...form, message: e.target.value})}
          placeholder="How can our patient coordination team assist you?"
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
        />
        {errors.message && <p className="text-xs text-rose-600 mt-1">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#172B4D] hover:bg-[#0878C9] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        <span>{isSubmitting ? 'Sending Message...' : 'Send Enquiry'}</span>
      </button>
    </form>
  );
}
