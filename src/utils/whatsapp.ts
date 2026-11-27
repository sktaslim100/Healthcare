import {HOSPITAL_CONFIG} from '../config/hospitalConfig';

export interface WhatsAppAppointmentPayload {
  patientName: string;
  phone: string;
  speciality: string;
  doctor: string;
  preferredDate: string;
  preferredTime: string;
  reason: string;
}

export function formatWhatsAppAppointmentMessage(data: WhatsAppAppointmentPayload): string {
  return [
    'Hello, I would like to book a medical appointment.',
    '',
    `Patient Name: ${data.patientName || ''}`,
    `Phone: ${data.phone || ''}`,
    `Speciality: ${data.speciality || ''}`,
    `Doctor: ${data.doctor || ''}`,
    `Preferred Date: ${data.preferredDate || ''}`,
    `Preferred Time: ${data.preferredTime || ''}`,
    `Reason for Visit: ${data.reason || ''}`,
    '',
    'Please confirm my appointment.',
  ].join('\n');
}

export function buildWhatsAppUrl(message?: string): string {
  const configured = HOSPITAL_CONFIG.contact.whatsappNumber;
  const digits = configured.replace(/\D/g, '');
  const base = digits.length >= 7 ? `https://wa.me/${digits}` : `https://wa.me/${encodeURIComponent(configured)}`;
  if (!message) {
    return `${base}?text=${encodeURIComponent('Hello, I would like to enquire about medical services and appointments.')}`;
  }
  return `${base}?text=${encodeURIComponent(message)}`;
}
