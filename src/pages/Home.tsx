import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  HeartHandshake,
  MessageSquare,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import DoctorCard from '../components/DoctorCard';
import Hero from '../components/Hero';
import HospitalImage from '../components/HospitalImage';
import SeoHead from '../components/SeoHead';
import ServiceCard from '../components/ServiceCard';
import TestimonialSlider from '../components/TestimonialSlider';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';
import {
  DOCTORS_DIRECTORY,
  HEALTH_ARTICLES,
  HOSPITAL_FAQS,
  HOSPITAL_MEDIA,
  MEDICAL_SERVICES,
  type HealthArticle,
} from '../data/healthcareData';

const HOME_SPECIALITY_IDS = [
  'general-medicine',
  'cardiology',
  'neurology',
  'orthopaedics',
  'paediatrics',
  'dermatology',
  'gynaecology',
  'dentistry',
  'diagnostic-services',
  'physiotherapy',
];

const WHY_CHOOSE_US = [
  {
    icon: Award,
    title: 'Experienced Medical Professionals',
    description:
      'Consultant physicians, surgeons, and clinical nurses collaborating across 15 specialities.',
  },
  {
    icon: Cpu,
    title: 'Modern Medical Equipment',
    description:
      'High-resolution 1.5T MRI, multi-slice CT, digital radiography, and automated laboratory analysers.',
  },
  {
    icon: HeartHandshake,
    title: 'Patient-Focused Treatment',
    description:
      'Care plans built around your medical history, recovery goals, and family support needs.',
  },
  {
    icon: MessageSquare,
    title: 'Transparent Communication',
    description:
      'Clear explanations of diagnostic findings, treatment options, and upfront consultation scheduling.',
  },
  {
    icon: Building2,
    title: 'Comfortable Facilities',
    description:
      'Calm sunlit waiting lounges, infection-controlled consultation suites, and accessible entrances.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality Healthcare',
    description:
      'Evidence-based clinical protocols, rigorous hygiene audits, and continuous safety monitoring.',
  },
];

const STATS = [
  {value: '22+', label: 'Years of Clinical Heritage'},
  {value: '45+', label: 'Medical & Surgical Specialists'},
  {value: '120,000+', label: 'Patient Visits Coordinated'},
  {value: '15', label: 'Dedicated Specialities'},
];

export default function Home() {
  const [openFaqId, setOpenFaqId] = useState<string>(HOSPITAL_FAQS[0].id);
  const [activeArticle, setActiveArticle] = useState<HealthArticle | null>(null);

  const homeServices = HOME_SPECIALITY_IDS.map((id) =>
    MEDICAL_SERVICES.find((s) => s.id === id),
  ).filter((s): s is NonNullable<typeof s> => Boolean(s));

  const featuredDoctors = DOCTORS_DIRECTORY.filter((d) => d.featuredOnHome).slice(0, 4);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Hospital',
      name: HOSPITAL_CONFIG.name,
      description:
        'Multi-speciality hospital providing outpatient specialist care, 24/7 emergency triage, and diagnostic imaging.',
      telephone: HOSPITAL_CONFIG.contact.mainPhoneDisplay,
      email: HOSPITAL_CONFIG.contact.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: HOSPITAL_CONFIG.address.line1,
        addressLocality: HOSPITAL_CONFIG.address.city,
        postalCode: HOSPITAL_CONFIG.address.postalCode,
        addressCountry: HOSPITAL_CONFIG.address.country,
      },
      openingHours: 'Mo-Su 00:00-23:59',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: HOSPITAL_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ];

  return (
    <>
      <SeoHead
        title={`${HOSPITAL_CONFIG.name} | Your Health, Our Priority`}
        description="Book specialist appointments, explore 15 medical departments, and access 24/7 emergency and diagnostic care at St. Jude's Multi-Speciality Hospital."
        path="/"
        structuredData={structuredData}
      />

      {/* 3 & 4. Hero + Trust Indicators */}
      <Hero />

      {/* 5. About Healthcare Centre */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-[#F5F8FC] min-h-[300px]">
            <HospitalImage
              src={HOSPITAL_MEDIA.consultingPatient}
              alt="Physician consulting attentively with a patient in a bright examination room"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#16A085] mb-2">About Our Healthcare Centre</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] tracking-tight mb-4">
              Clinical Precision Grounded in Human Compassion
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-6">
              At {HOSPITAL_CONFIG.name}, every patient journey begins with careful listening. Our physicians, diagnostic
              specialists, and nursing teams work under one roof so consultations, lab tests, and follow-up treatments
              stay seamlessly connected.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7">
              <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200/80">
                <h3 className="font-display text-sm font-bold text-[#172B4D] mb-1">Our Mission</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Deliver timely, evidence-based medical care in an environment where every patient feels respected and
                  informed.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200/80">
                <h3 className="font-display text-sm font-bold text-[#172B4D] mb-1">Our Philosophy</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Preventive clarity first—combining accurate diagnostics with clear, ethical guidance at every stage.
                </p>
              </div>
            </div>

            <div>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#172B4D] hover:bg-[#0878C9] text-white font-semibold text-sm transition-colors"
              >
                <span>Read More About Us</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Specialities and Medical Services (10 Specialities) */}
      <section className="py-16 lg:py-24 bg-[#F5F8FC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#0878C9] mb-2">Specialities & Medical Services</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] tracking-tight">
                Comprehensive Multi-Speciality Care Under One Roof
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878C9] hover:text-[#0662A6] whitespace-nowrap shrink-0"
            >
              <span>View all 15 services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {homeServices.map((service) => (
              <ServiceCard key={service.id} service={service} variant="compact" />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Featured Doctors */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#16A085] mb-2">Medical Specialists</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] tracking-tight">
                Meet Our Featured Doctors
              </h2>
            </div>
            <Link
              to="/doctors"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878C9] hover:text-[#0662A6] whitespace-nowrap shrink-0"
            >
              <span>Browse full doctor directory</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        </div>
      </section>

      {/* 8 & 9. Why Choose Us + Healthcare Statistics */}
      <section className="py-16 lg:py-24 bg-[#F5F8FC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-[#0878C9] mb-2">Why Patients Choose Us</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] tracking-tight">
              Built Around Safety, Clarity, and Respect
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
            {WHY_CHOOSE_US.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white rounded-xl border border-slate-200 p-6">
                  <div className="w-11 h-11 rounded-lg bg-[#16A085]/10 text-[#16A085] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#172B4D] mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>

          {/* Healthcare Statistics Band */}
          <div className="bg-[#172B4D] rounded-2xl p-8 sm:p-10 text-white">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums mb-1">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300">{stat.label}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-6 pt-4 border-t border-white/10">
              Illustrative hospital profile metrics — update in configuration with your facility’s verified figures.
            </p>
          </div>
        </div>
      </section>

      {/* 10. Patient Testimonials */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <p className="text-sm font-semibold text-[#16A085] mb-2">Patient Experiences</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] tracking-tight">
              Stories From Families We Care For
            </h2>
          </div>
          <TestimonialSlider />
        </div>
      </section>

      {/* 11. Appointment Booking CTA Banner */}
      <section className="py-14 lg:py-16 bg-[#0878C9] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-2">
              Need a Specialist Consultation or Preventive Checkup?
            </h2>
            <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
              Submit an appointment request online in under two minutes or speak directly with our reception desk.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact#appointment-form"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white text-[#0878C9] hover:bg-blue-50 font-semibold text-sm transition-colors whitespace-nowrap"
            >
              <span>Book an Appointment</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={HOSPITAL_CONFIG.contact.mainPhoneHref}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-white/40 hover:bg-white/10 text-white font-semibold text-sm transition-colors whitespace-nowrap tabular-nums"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>{HOSPITAL_CONFIG.contact.mainPhoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>

      {/* 12. Frequently Asked Questions */}
      <section className="py-16 lg:py-24 bg-[#F5F8FC] border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-sm font-semibold text-[#0878C9] mb-2">Patient Information</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {HOSPITAL_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-display font-semibold text-[#172B4D] hover:text-[#0878C9] transition-colors"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0878C9]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. Latest Health Articles & Blogs */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-[#16A085] mb-2">Health Education</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] tracking-tight">
              Latest Health Articles & Patient Guides
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HEALTH_ARTICLES.map((article) => (
              <article
                key={article.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="aspect-[16/10] bg-[#F5F8FC] overflow-hidden">
                    <HospitalImage src={article.image} alt={article.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-6">
                    <p className="text-xs text-slate-500 mb-2">
                      {article.category} · {article.publishedDate} · {article.readTime}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#172B4D] mb-2 leading-snug">
                      {article.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">{article.excerpt}</p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878C9] hover:text-[#0662A6]"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-[#172B4D]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 mb-5">
              <div>
                <p className="text-xs font-semibold text-[#16A085] mb-1">
                  {activeArticle.category} · {activeArticle.publishedDate} · {activeArticle.readTime}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#172B4D]">{activeArticle.title}</h3>
                <p className="text-xs text-slate-500 mt-1">Reviewed by {activeArticle.author}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed mb-6">
              {activeArticle.content.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <CheckCircle2 className="w-4 h-4 text-[#16A085] shrink-0" aria-hidden="true" />
                <span>Educational guide only — consult a physician for personalised medical advice.</span>
              </div>
              <Link
                to="/contact#appointment-form"
                onClick={() => setActiveArticle(null)}
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0878C9] text-white text-xs font-semibold whitespace-nowrap"
              >
                Book Consultation
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
