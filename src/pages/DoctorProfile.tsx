import {ArrowLeft, ArrowRight, Award, CheckCircle2, Clock, Globe, Stethoscope} from 'lucide-react';
import {Link, useParams} from 'react-router-dom';
import HospitalImage from '../components/HospitalImage';
import PageBanner from '../components/PageBanner';
import SeoHead from '../components/SeoHead';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';
import {DOCTORS_DIRECTORY} from '../data/healthcareData';

export default function DoctorProfile() {
  const {slug} = useParams<{slug: string}>();
  const doctor = DOCTORS_DIRECTORY.find((d) => d.slug === slug);

  if (!doctor) {
    return (
      <>
        <SeoHead
          title={`Doctor Not Found | ${HOSPITAL_CONFIG.name}`}
          description="Browse our full directory of medical specialists."
          path="/doctors"
        />
        <PageBanner
          title="Doctor Profile Not Found"
          description="The physician profile you requested could not be located."
          breadcrumbs={[{label: 'Our Doctors', to: '/doctors'}, {label: 'Not Found'}]}
        />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0878C9] text-white font-semibold text-sm"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Doctor Directory</span>
          </Link>
        </div>
      </>
    );
  }

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Physician',
      name: doctor.name,
      medicalSpecialty: doctor.speciality,
      description: doctor.biography,
      worksFor: {
        '@type': 'Hospital',
        name: HOSPITAL_CONFIG.name,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/`},
        {'@type': 'ListItem', position: 2, name: 'Our Doctors', item: `${window.location.origin}/doctors`},
        {'@type': 'ListItem', position: 3, name: doctor.name, item: `${window.location.origin}/doctors/${doctor.slug}`},
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title={`${doctor.name} (${doctor.speciality}) | ${HOSPITAL_CONFIG.name}`}
        description={`${doctor.name} — ${doctor.qualifications}. ${doctor.shortBio}`}
        path={`/doctors/${doctor.slug}`}
        structuredData={structuredData}
      />

      <PageBanner
        title={doctor.name}
        description={`${doctor.speciality} · ${doctor.qualifications}`}
        breadcrumbs={[{label: 'Our Doctors', to: '/doctors'}, {label: doctor.name}]}
      />

      <section className="py-12 lg:py-16 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-6">
            <Link
              to="/doctors"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878C9] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>All Specialists</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Portrait & Schedule Card */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="aspect-[3/3.5] bg-slate-100">
                <HospitalImage
                  src={doctor.portrait}
                  alt={doctor.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#172B4D]">{doctor.name}</h2>
                  <p className="text-sm font-semibold text-[#16A085]">{doctor.speciality}</p>
                </div>

                <div className="space-y-2.5 text-sm text-slate-600 pt-3 border-t border-slate-100">
                  <p className="flex items-start gap-2.5">
                    <Award className="w-4 h-4 text-[#0878C9] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="tabular-nums">{doctor.experienceYears} years of clinical experience</span>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <Globe className="w-4 h-4 text-[#16A085] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Languages: {doctor.languages.join(', ')}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <h3 className="font-display text-sm font-bold text-[#172B4D] flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-[#0878C9]" aria-hidden="true" />
                    <span>Consultation Timings</span>
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm tabular-nums">
                    {doctor.consultationTimings.map((slot) => (
                      <li key={slot.day} className="flex items-center justify-between text-slate-600">
                        <span className="font-medium text-[#172B4D]">{slot.day}</span>
                        <span>{slot.hours}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/contact?specialty=${encodeURIComponent(doctor.speciality)}&doctor=${encodeURIComponent(doctor.name)}#appointment-form`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] text-white font-semibold text-sm transition-colors"
                >
                  <span>Book Appointment</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Biography & Expertise */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
                <h2 className="font-display text-2xl font-bold text-[#172B4D] mb-3">Clinical Biography</h2>
                <p className="text-base text-slate-600 leading-relaxed mb-6">{doctor.biography}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-xl bg-[#F5F8FC] border border-slate-200">
                  <div>
                    <p className="text-xs font-semibold text-[#0878C9] mb-1">Qualifications & Degrees</p>
                    <p className="text-sm font-medium text-[#172B4D]">{doctor.qualifications}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#16A085] mb-1">Primary Specialisation</p>
                    <p className="text-sm font-medium text-[#172B4D]">{doctor.speciality}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-[#172B4D] flex items-center gap-2 mb-4">
                  <Stethoscope className="w-5 h-5 text-[#0878C9]" aria-hidden="true" />
                  <span>Areas of Expertise</span>
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {doctor.areasOfExpertise.map((area) => (
                    <li
                      key={area}
                      className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/80 text-sm text-[#172B4D]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#16A085] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#172B4D]">
                    Schedule With {doctor.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">{doctor.isPlaceholderNote}</p>
                </div>
                <Link
                  to={`/contact?specialty=${encodeURIComponent(doctor.speciality)}&doctor=${encodeURIComponent(doctor.name)}#appointment-form`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#16A085] hover:bg-[#12826C] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Request Appointment</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
