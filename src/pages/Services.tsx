import {Ambulance, ArrowRight, CheckCircle2, Phone, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import SeoHead from '../components/SeoHead';
import ServiceCard from '../components/ServiceCard';
import ServiceIcon from '../components/ServiceIcon';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';
import {DOCTORS_DIRECTORY, MEDICAL_SERVICES, type MedicalService} from '../data/healthcareData';

const CATEGORIES = [
  'All Departments',
  'Medical Specialities',
  'Diagnostic Services',
  'Preventive & Emergency',
] as const;

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('All Departments');
  const [selectedService, setSelectedService] = useState<MedicalService | null>(null);

  const specialtyParam = searchParams.get('specialty');

  useEffect(() => {
    if (specialtyParam) {
      const match = MEDICAL_SERVICES.find((s) => s.slug === specialtyParam);
      if (match) {
        setSelectedService(match);
        setActiveCategory('All Departments');
      }
    }
  }, [specialtyParam]);

  const filteredServices = useMemo(() => {
    if (activeCategory === 'All Departments') return MEDICAL_SERVICES;
    return MEDICAL_SERVICES.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const matchedDoctors = useMemo(() => {
    if (!selectedService) return [];
    return DOCTORS_DIRECTORY.filter(
      (d) => d.speciality.toLowerCase() === selectedService.title.toLowerCase(),
    );
  }, [selectedService]);

  const closeDetail = () => {
    setSelectedService(null);
    if (specialtyParam) {
      searchParams.delete('specialty');
      setSearchParams(searchParams, {replace: true});
    }
  };

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'MedicalClinic',
      name: HOSPITAL_CONFIG.name,
      medicalSpecialty: MEDICAL_SERVICES.map((s) => s.title),
      url: `${window.location.origin}/services`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/`},
        {'@type': 'ListItem', position: 2, name: 'Our Services', item: `${window.location.origin}/services`},
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title={`Services & Specialities | ${HOSPITAL_CONFIG.name}`}
        description="Explore 15 medical, surgical, diagnostic, preventive, and 24/7 emergency departments. Book a specialist consultation online."
        path="/services"
        structuredData={structuredData}
      />

      <PageBanner
        title="Medical Services & Specialities"
        description="Fifteen integrated clinical, diagnostic, preventive, and emergency departments designed for accurate diagnosis and coordinated recovery."
        breadcrumbs={[{label: 'Our Services'}]}
      />

      <section className="py-12 lg:py-16 bg-[#F5F8FC] min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white rounded-xl border border-slate-200">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    activeCategory === category
                      ? 'bg-[#0878C9] text-white'
                      : 'text-slate-600 hover:text-[#172B4D] hover:bg-[#F5F8FC]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            <p className="text-sm text-slate-600 tabular-nums">
              Showing {filteredServices.length} of {MEDICAL_SERVICES.length} departments
            </p>
          </div>

          {/* 15 Service Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                variant="detailed"
                onLearnMore={(item) => setSelectedService(item)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Prominent 24/7 Emergency Contact Section */}
      <section className="py-14 bg-[#172B4D] text-white border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Ambulance className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#5EEAD4] mb-1">24/7 Emergency & Trauma Support</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                Immediate Acute Care When Every Minute Counts
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Our emergency physicians, cardiac triage unit, and ambulance dispatch desk operate 24 hours a day. For
                urgent medical emergencies, call our dedicated hotline immediately.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={HOSPITAL_CONFIG.contact.emergencyPhoneHref}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#16A085] hover:bg-[#12826C] text-white font-semibold text-sm transition-colors tabular-nums whitespace-nowrap"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call Emergency: {HOSPITAL_CONFIG.contact.emergencyPhoneDisplay}</span>
            </a>
            <Link
              to="/contact#appointment-form"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-white/25 hover:bg-white/10 text-white font-semibold text-sm transition-colors whitespace-nowrap"
            >
              <span>Non-Urgent Booking</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Expandable Service Detail Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 bg-[#172B4D]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedService.title}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#0878C9]/10 text-[#0878C9] flex items-center justify-center shrink-0">
                  <ServiceIcon name={selectedService.iconName} className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#16A085]">{selectedService.category}</p>
                  <h3 className="font-display text-2xl font-bold text-[#172B4D]">{selectedService.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDetail}
                aria-label="Close service details"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-6">
              {selectedService.fullDescription}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="font-display text-sm font-bold text-[#172B4D] mb-2.5">Conditions & Care Scope</h4>
                <ul className="space-y-2">
                  {selectedService.conditionsTreated.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-[#16A085] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-display text-sm font-bold text-[#172B4D] mb-2.5">Available Consultation Options</h4>
                <ul className="space-y-2">
                  {selectedService.consultationOptions.map((option) => (
                    <li key={option} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-[#0878C9] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{option}</span>
                    </li>
                  ))}
                </ul>

                {matchedDoctors.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <h4 className="font-display text-sm font-bold text-[#172B4D] mb-2">Department Specialists</h4>
                    <ul className="space-y-1.5">
                      {matchedDoctors.map((doc) => (
                        <li key={doc.id}>
                          <Link
                            to={`/doctors/${doc.slug}`}
                            onClick={closeDetail}
                            className="text-sm font-medium text-[#0878C9] hover:underline"
                          >
                            {doc.name} ({doc.qualifications})
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={closeDetail}
                className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <Link
                to={`/contact?specialty=${encodeURIComponent(selectedService.title)}#appointment-form`}
                onClick={closeDetail}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] text-white text-sm font-semibold transition-colors"
              >
                <span>Book {selectedService.title}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
