import {ArrowRight, Award, Clock, HeartHandshake, Microscope, Phone} from 'lucide-react';
import {Link} from 'react-router-dom';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';
import {HOSPITAL_MEDIA} from '../data/healthcareData';
import HospitalImage from './HospitalImage';

const TRUST_INDICATORS = [
  {
    icon: Award,
    title: 'Experienced Doctors',
    detail: 'Board-certified specialists across 15 medical and surgical disciplines.',
  },
  {
    icon: Microscope,
    title: 'Advanced Medical Facilities',
    detail: '1.5T MRI, multi-slice CT, and automated clinical pathology lab.',
  },
  {
    icon: HeartHandshake,
    title: 'Patient-Centred Care',
    detail: 'Unhurried consultations, clear treatment plans, and family guidance.',
  },
  {
    icon: Clock,
    title: '24/7 Emergency Support',
    detail: 'Round-the-clock physician triage, trauma bay, and ambulance dispatch.',
  },
];

export default function Hero() {
  return (
    <section aria-label="Hospital Welcome">
      {/* Main Hero Frame */}
      <div className="relative bg-[#172B4D] overflow-hidden">
        <div className="absolute inset-0">
          <HospitalImage
            src={HOSPITAL_MEDIA.heroExterior}
            alt="St. Jude's Multi-Speciality Hospital architectural exterior and landscaped entrance"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#172B4D]/92 via-[#172B4D]/75 to-[#172B4D]/30"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#5EEAD4] tracking-wide mb-4">
              {HOSPITAL_CONFIG.name} · {HOSPITAL_CONFIG.address.city}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold text-white leading-[1.08] tracking-tight mb-6">
              Your health deserves exceptional care. Experience trusted medical expertise, advanced healthcare solutions
            </h1>
            <p className="text-base sm:text-lg text-slate-100 leading-relaxed mb-8 max-w-xl">
              Coordinated multi-speciality medicine, rapid diagnostics, and 24/7 emergency care delivered with clinical
              rigour and genuine human warmth for every stage of life.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                to="/contact#appointment-form"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] text-white font-semibold text-sm sm:text-base transition-colors shadow-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Book an Appointment</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-slate-100 text-black border border-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Explore Our Services</span>
              </Link>

              <a
                href={HOSPITAL_CONFIG.contact.emergencyPhoneHref}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-[#16A085] hover:bg-[#12826C] text-white font-semibold text-sm sm:text-base transition-colors whitespace-nowrap tabular-nums"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Emergency Call</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Column Trust Indicators Strip */}
      <div className="bg-[#F5F8FC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_INDICATORS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 p-4 rounded-xl bg-white border border-slate-200/80"
                >
                  <div className="w-11 h-11 rounded-lg bg-[#0878C9]/10 text-[#0878C9] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-bold text-[#172B4D] mb-1">{item.title}</h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
