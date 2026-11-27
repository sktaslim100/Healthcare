import {
  Clock,
  Cross,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  X,
  Youtube,
} from 'lucide-react';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';

type LegalDocKey = 'privacy' | 'terms' | 'disclaimer' | 'sitemap' | null;

export default function Footer() {
  const [activeDoc, setActiveDoc] = useState<LegalDocKey>(null);

  return (
    <footer className="bg-[#172B4D] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Column 1: Logo and About */}
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5 text-white mb-4">
            <span className="w-9 h-9 rounded-lg bg-[#0878C9] text-white flex items-center justify-center shrink-0">
              <Cross className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              {HOSPITAL_CONFIG.shortName}
            </span>
          </Link>
          <p className="text-sm text-slate-300 leading-relaxed mb-5">
            A modern multi-speciality hospital and outpatient care centre delivering safe, evidence-based medicine,
            24/7 emergency response, and compassionate patient support.
          </p>
          <div className="flex items-center gap-3">
            <a
              href={HOSPITAL_CONFIG.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#0878C9] text-white flex items-center justify-center transition-colors"
            >
              <Facebook className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={HOSPITAL_CONFIG.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#0878C9] text-white flex items-center justify-center transition-colors"
            >
              <Instagram className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={HOSPITAL_CONFIG.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#0878C9] text-white flex items-center justify-center transition-colors"
            >
              <Linkedin className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={HOSPITAL_CONFIG.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#0878C9] text-white flex items-center justify-center transition-colors"
            >
              <Youtube className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h3 className="font-display text-sm font-semibold text-white tracking-wide mb-4">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-white transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-white transition-colors">
                Services & Specialities
              </Link>
            </li>
            <li>
              <Link to="/doctors" className="hover:text-white transition-colors">
                Our Doctors
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition-colors">
                Contact Us & Appointments
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-white transition-colors">
                Staff Admin Portal
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Our Services */}
        <div>
          <h3 className="font-display text-sm font-semibold text-white tracking-wide mb-4">Our Services</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/services?specialty=general-medicine" className="hover:text-white transition-colors">
                General Medicine
              </Link>
            </li>
            <li>
              <Link to="/services?specialty=cardiology" className="hover:text-white transition-colors">
                Cardiology
              </Link>
            </li>
            <li>
              <Link to="/services?specialty=orthopaedics" className="hover:text-white transition-colors">
                Orthopaedics
              </Link>
            </li>
            <li>
              <Link to="/services?specialty=paediatrics" className="hover:text-white transition-colors">
                Paediatrics
              </Link>
            </li>
            <li>
              <Link to="/services?specialty=dermatology" className="hover:text-white transition-colors">
                Dermatology
              </Link>
            </li>
            <li>
              <Link to="/services?specialty=diagnostic-services" className="hover:text-white transition-colors">
                Diagnostics & Laboratory
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact Information */}
        <div>
          <h3 className="font-display text-sm font-semibold text-white tracking-wide mb-4">Contact Information</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#16A085] shrink-0 mt-1" aria-hidden="true" />
              <span>{HOSPITAL_CONFIG.address.full}</span>
            </li>
            <li className="flex items-center gap-2.5 tabular-nums">
              <Phone className="w-4 h-4 text-[#0878C9] shrink-0" aria-hidden="true" />
              <a href={HOSPITAL_CONFIG.contact.mainPhoneHref} className="hover:text-white transition-colors">
                {HOSPITAL_CONFIG.contact.mainPhoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#0878C9] shrink-0" aria-hidden="true" />
              <a href={`mailto:${HOSPITAL_CONFIG.contact.email}`} className="hover:text-white transition-colors break-all">
                {HOSPITAL_CONFIG.contact.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5 tabular-nums">
              <Clock className="w-4 h-4 text-[#16A085] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p>{HOSPITAL_CONFIG.hours.opd}</p>
                <p className="text-xs text-slate-400 mt-0.5">Emergency: {HOSPITAL_CONFIG.hours.emergency}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#11203B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {HOSPITAL_CONFIG.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveDoc('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('terms')}
              className="hover:text-white transition-colors"
            >
              Terms and Conditions
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('disclaimer')}
              className="hover:text-white transition-colors"
            >
              Medical Disclaimer
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('sitemap')}
              className="hover:text-white transition-colors"
            >
              Sitemap
            </button>
          </div>
        </div>
      </div>

      {/* Policy / Sitemap Modal */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-50 bg-[#172B4D]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Hospital Policy Information"
        >
          <div className="bg-white text-[#172B4D] rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h4 className="font-display text-lg font-bold">
                {activeDoc === 'privacy' && 'Patient Privacy Policy'}
                {activeDoc === 'terms' && 'Terms and Conditions'}
                {activeDoc === 'disclaimer' && 'Medical & Appointment Disclaimer'}
                {activeDoc === 'sitemap' && 'Website Sitemap'}
              </h4>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                aria-label="Close dialog"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {activeDoc === 'privacy' && (
              <div className="text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  Appointment requests and contact enquiries submitted through this portal are transmitted directly to our
                  hospital backend for scheduling coordination and are never stored in browser local storage.
                </p>
                <p>
                  Please avoid submitting sensitive clinical records or emergency symptoms through online web forms.
                </p>
              </div>
            )}

            {activeDoc === 'terms' && (
              <div className="text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  Submitting an appointment request online or initiating a WhatsApp enquiry initiates a scheduling review
                  with our Patient Coordination Desk. Appointment times are finalised only upon direct confirmation.
                </p>
                <p>
                  Hospital policies, physician availability, and consultation hours are subject to clinical emergency
                  schedules.
                </p>
              </div>
            )}

            {activeDoc === 'disclaimer' && (
              <div className="text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  Information published on this website is intended for general patient education and does not replace an
                  in-person medical evaluation or diagnosis by a qualified physician.
                </p>
                <p>
                  If you are experiencing chest pain, severe breathing difficulty, sudden weakness, or acute trauma, call{' '}
                  <span className="font-semibold text-[#172B4D]">{HOSPITAL_CONFIG.contact.emergencyPhoneDisplay}</span>{' '}
                  or visit the Emergency Department immediately.
                </p>
              </div>
            )}

            {activeDoc === 'sitemap' && (
              <div className="text-sm space-y-2.5">
                <p className="text-slate-600 mb-3">Navigate directly to any of our five hospital sections:</p>
                <ul className="space-y-2 text-[#0878C9] font-medium">
                  <li>
                    <Link to="/" onClick={() => setActiveDoc(null)} className="hover:underline">
                      Home — Overview, Specialities, Featured Doctors & FAQs
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" onClick={() => setActiveDoc(null)} className="hover:underline">
                      About Us — Story, Leadership, Facilities & Gallery
                    </Link>
                  </li>
                  <li>
                    <Link to="/services" onClick={() => setActiveDoc(null)} className="hover:underline">
                      Our Services — 15 Medical & Diagnostic Departments
                    </Link>
                  </li>
                  <li>
                    <Link to="/doctors" onClick={() => setActiveDoc(null)} className="hover:underline">
                      Our Doctors — Searchable Directory & Specialist Profiles
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" onClick={() => setActiveDoc(null)} className="hover:underline">
                      Contact Us — Appointment Booking, Enquiries & Campus Directions
                    </Link>
                  </li>
                </ul>
                <p className="text-xs text-slate-500 pt-2">
                  XML Sitemap available at <a href="/sitemap.xml" className="underline">/sitemap.xml</a>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
