import {
  Ambulance,
  Clock,
  ExternalLink,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Youtube,
} from 'lucide-react';
import {useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import AppointmentForm from '../components/AppointmentForm';
import ContactForm from '../components/ContactForm';
import PageBanner from '../components/PageBanner';
import SeoHead from '../components/SeoHead';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';
import {buildWhatsAppUrl} from '../utils/whatsapp';

const CAMPUS_ZONES = [
  {
    id: 'main',
    label: 'Main Entrance & OPD',
    detail: 'Ground floor reception, outpatient clinics, pharmacy, and wheelchair-accessible patient drop-off.',
    access: 'Enter via Meridian Medical Parkway Gate A. Valet & short-term drop-off lane available.',
  },
  {
    id: 'emergency',
    label: '24/7 Emergency Bay',
    detail: 'Dedicated ambulance approach, acute trauma triage desk, and immediate cardiac & stroke stabilisation.',
    access: 'West Wing Emergency Drive (open 24/7 with priority ambulance clearance).',
  },
  {
    id: 'diagnostics',
    label: 'Diagnostics & Lab',
    detail: 'Early-morning blood collection (from 6:30 AM), 1.5T MRI, CT scanning, and ultrasound suites.',
    access: 'East Atrium Level 1 — direct elevator access from underground patient parking.',
  },
  {
    id: 'parking',
    label: 'Parking & Transit',
    detail: '350 covered patient parking spaces with EV charging and step-free hospital lobby elevators.',
    access: 'Bus routes 14 & 28 stop directly outside Meridian Parkway Medical Plaza.',
  },
];

export default function Contact() {
  const [searchParams] = useSearchParams();
  const initialSpeciality = searchParams.get('specialty') || '';
  const initialDoctor = searchParams.get('doctor') || '';
  const [activeZoneId, setActiveZoneId] = useState(CAMPUS_ZONES[0].id);

  const activeZone = CAMPUS_ZONES.find((z) => z.id === activeZoneId) || CAMPUS_ZONES[0];

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: HOSPITAL_CONFIG.name,
      telephone: HOSPITAL_CONFIG.contact.mainPhoneDisplay,
      email: HOSPITAL_CONFIG.contact.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: HOSPITAL_CONFIG.address.line1,
        addressLocality: HOSPITAL_CONFIG.address.city,
        postalCode: HOSPITAL_CONFIG.address.postalCode,
        addressCountry: HOSPITAL_CONFIG.address.country,
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: HOSPITAL_CONFIG.coordinates.lat,
        longitude: HOSPITAL_CONFIG.coordinates.lng,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/`},
        {'@type': 'ListItem', position: 2, name: 'Contact Us', item: `${window.location.origin}/contact`},
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title={`Contact Us & Book Appointment | ${HOSPITAL_CONFIG.name}`}
        description="Book a specialist appointment online, send a general enquiry, reach our 24/7 emergency desk, or get campus directions."
        path="/contact"
        structuredData={structuredData}
      />

      <PageBanner
        title="Contact Us & Appointment Booking"
        description="Schedule an in-person or online specialist consultation, contact patient relations, or find directions to our campus."
        breadcrumbs={[{label: 'Contact Us'}]}
      />

      <section className="py-12 lg:py-16 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          {/* Top Grid: Contact Details + Appointment Booking Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Contact Information Column */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-bold text-[#172B4D]">Hospital Contact Details</h2>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#0878C9] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172B4D]">Hospital Address</p>
                      <p className="text-slate-600">{HOSPITAL_CONFIG.address.full}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 tabular-nums">
                    <Phone className="w-5 h-5 text-[#0878C9] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172B4D]">Reception & Appointments</p>
                      <a href={HOSPITAL_CONFIG.contact.mainPhoneHref} className="text-[#0878C9] hover:underline font-medium">
                        {HOSPITAL_CONFIG.contact.mainPhoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 tabular-nums">
                    <Ambulance className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172B4D]">24/7 Emergency Helpline</p>
                      <a
                        href={HOSPITAL_CONFIG.contact.emergencyPhoneHref}
                        className="text-rose-600 hover:underline font-semibold"
                      >
                        {HOSPITAL_CONFIG.contact.emergencyPhoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#0878C9] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172B4D]">Email Address</p>
                      <a href={`mailto:${HOSPITAL_CONFIG.contact.email}`} className="text-[#0878C9] hover:underline break-all">
                        {HOSPITAL_CONFIG.contact.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 tabular-nums">
                    <Clock className="w-5 h-5 text-[#16A085] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#172B4D]">Working Hours</p>
                      <p className="text-slate-600">{HOSPITAL_CONFIG.hours.opd}</p>
                      <p className="text-slate-600">{HOSPITAL_CONFIG.hours.sunday}</p>
                      <p className="text-slate-600">Diagnostics: {HOSPITAL_CONFIG.hours.diagnostics}</p>
                      <p className="text-[#16A085] font-medium mt-0.5">Emergency: {HOSPITAL_CONFIG.hours.emergency}</p>
                    </div>
                  </div>
                </div>

                {/* WhatsApp + Social Actions */}
                <div className="pt-5 border-t border-slate-100 space-y-4">
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#16A085] hover:bg-[#12826C] text-white font-semibold text-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Message Scheduling Desk on WhatsApp</span>
                  </a>
                  <p className="text-xs text-slate-500">
                    WhatsApp enquiries are reviewed by our Patient Coordination Desk during OPD hours and are confirmed
                    separately.
                  </p>

                  <div className="flex items-center gap-2.5 pt-2">
                    <span className="text-xs font-medium text-slate-500 mr-1">Connect:</span>
                    <a
                      href={HOSPITAL_CONFIG.social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="w-9 h-9 rounded-lg border border-slate-200 hover:border-[#0878C9] hover:text-[#0878C9] flex items-center justify-center transition-colors"
                    >
                      <Facebook className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <a
                      href={HOSPITAL_CONFIG.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="w-9 h-9 rounded-lg border border-slate-200 hover:border-[#0878C9] hover:text-[#0878C9] flex items-center justify-center transition-colors"
                    >
                      <Instagram className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <a
                      href={HOSPITAL_CONFIG.social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="w-9 h-9 rounded-lg border border-slate-200 hover:border-[#0878C9] hover:text-[#0878C9] flex items-center justify-center transition-colors"
                    >
                      <Linkedin className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <a
                      href={HOSPITAL_CONFIG.social.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                      className="w-9 h-9 rounded-lg border border-slate-200 hover:border-[#0878C9] hover:text-[#0878C9] flex items-center justify-center transition-colors"
                    >
                      <Youtube className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Emergency Assistance Box */}
              <div className="bg-[#172B4D] text-white rounded-2xl p-6">
                <div className="flex items-center gap-2.5 mb-2">
                  <Ambulance className="w-5 h-5 text-[#16A085]" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold">Emergency Assistance</h3>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  Do not wait for an online form reply for urgent symptoms such as chest pain, breathing distress,
                  severe bleeding, or stroke signs.
                </p>
                <a
                  href={HOSPITAL_CONFIG.contact.emergencyPhoneHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A085] hover:bg-[#12826C] text-white text-sm font-semibold transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call {HOSPITAL_CONFIG.contact.emergencyPhoneDisplay}</span>
                </a>
              </div>
            </aside>

            {/* Right Appointment Form */}
            <div className="lg:col-span-7">
              <AppointmentForm initialSpeciality={initialSpeciality} initialDoctor={initialDoctor} />
            </div>
          </div>

          {/* Bottom Grid: General Contact Enquiry Form + Campus Map & Directions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6">
              <ContactForm />
            </div>

            <div id="campus-map" className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#172B4D]">Location & Campus Directions</h2>
                  <p className="text-sm text-slate-600 mt-1">{HOSPITAL_CONFIG.address.full}</p>
                </div>
                <a
                  href={HOSPITAL_CONFIG.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Navigation className="w-4 h-4" aria-hidden="true" />
                  <span>Get Directions</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              {/* Embedded OpenStreetMap / Campus Locator Frame + Interactive Campus Guide */}
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#F5F8FC] mb-5">
                <iframe
                  title="Hospital Campus Location Map"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${HOSPITAL_CONFIG.coordinates.lng - 0.015}%2C${HOSPITAL_CONFIG.coordinates.lat - 0.01}%2C${HOSPITAL_CONFIG.coordinates.lng + 0.015}%2C${HOSPITAL_CONFIG.coordinates.lat + 0.01}&layer=mapnik&marker=${HOSPITAL_CONFIG.coordinates.lat}%2C${HOSPITAL_CONFIG.coordinates.lng}`}
                  className="w-full h-64 border-0"
                  loading="lazy"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#172B4D] mb-2.5">Campus Access Guide</p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {CAMPUS_ZONES.map((zone) => (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setActiveZoneId(zone.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        activeZoneId === zone.id
                          ? 'bg-[#0878C9] text-white'
                          : 'bg-[#F5F8FC] text-slate-600 hover:text-[#172B4D]'
                      }`}
                    >
                      {zone.label}
                    </button>
                  ))}
                </div>
                <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 text-sm">
                  <p className="font-semibold text-[#172B4D] mb-1">{activeZone.label}</p>
                  <p className="text-slate-600 mb-1.5">{activeZone.detail}</p>
                  <p className="text-xs text-[#0878C9] font-medium">{activeZone.access}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
