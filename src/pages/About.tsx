import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cpu,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import HospitalImage from '../components/HospitalImage';
import PageBanner from '../components/PageBanner';
import SeoHead from '../components/SeoHead';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';
import {HOSPITAL_MEDIA, HOSPITAL_MILESTONES, LEADERSHIP_TEAM} from '../data/healthcareData';

const CORE_VALUES = [
  {
    title: 'Patient Safety First',
    description:
      'Every clinical pathway follows verified infection-control, medication-safety, and surgical checklist protocols.',
  },
  {
    title: 'Clinical Integrity',
    description:
      'We recommend only evidence-backed diagnostic tests and treatments that serve the patient’s best outcome.',
  },
  {
    title: 'Respect & Dignity',
    description:
      'Culturally sensitive, confidential care where patients and families are active partners in every decision.',
  },
  {
    title: 'Collaborative Expertise',
    description:
      'Physicians, radiologists, nurses, and physiotherapists review complex cases together for cohesive recovery.',
  },
];

const GALLERY_ITEMS = [
  {
    src: HOSPITAL_MEDIA.heroExterior,
    title: 'Main Hospital Entrance & Landscaped Drop-Off',
    caption: 'Step-free patient access with sheltered emergency and outpatient arrival bays.',
  },
  {
    src: HOSPITAL_MEDIA.receptionAtrium,
    title: 'Main Reception Atrium & Patient Lounge',
    caption: 'Natural timber and daylight atrium designed to reduce clinical waiting anxiety.',
  },
  {
    src: HOSPITAL_MEDIA.diagnosticLab,
    title: 'Diagnostic Imaging & Automated Laboratory Wing',
    caption: 'High-resolution 1.5T MRI suite and central clinical pathology workstations.',
  },
  {
    src: HOSPITAL_MEDIA.consultingPatient,
    title: 'Outpatient Consultation Suite',
    caption: 'Private consultation rooms built for unhurried doctor-patient conversations.',
  },
];

const INFRASTRUCTURE_POINTS = [
  '1.5 Tesla MRI & Multi-Slice Helical CT Imaging',
  '24/7 Emergency Triage & Trauma Stabilisation Bays',
  'Automated Central Haematology & Biochemistry Lab',
  'Modular Laminar-Airflow Operating Suites',
  'Dedicated Neonatal & Paediatric Outpatient Wing',
  'In-House Physiotherapy & Mobility Rehabilitation Studio',
];

const RECOGNITIONS = [
  'Quality & Patient Safety Management Framework (Placeholder Accreditation)',
  'Infection Prevention & Sterilisation Audit Excellence',
  'Rapid Stroke & Cardiac Emergency Triage Preparedness',
  'Digital Patient Records & Privacy Safeguard Compliance',
];

export default function About() {
  const [lightboxImage, setLightboxImage] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'MedicalClinic',
      name: HOSPITAL_CONFIG.name,
      description:
        'Learn about our clinical heritage, mission, advanced medical infrastructure, leadership team, and commitment to patient safety.',
      url: `${window.location.origin}/about`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/`},
        {'@type': 'ListItem', position: 2, name: 'About Us', item: `${window.location.origin}/about`},
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title={`About Us | ${HOSPITAL_CONFIG.name}`}
        description="Discover the story, mission, medical leadership, advanced diagnostic infrastructure, and patient safety values at St. Jude's Multi-Speciality Hospital."
        path="/about"
        structuredData={structuredData}
      />

      <PageBanner
        title="About Our Hospital"
        description="Over two decades of coordinated multi-speciality healthcare, advanced clinical diagnostics, and compassionate support for families."
        breadcrumbs={[{label: 'About Us'}]}
      />

      {/* Introduction */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#16A085] mb-2">Who We Are</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B4D] tracking-tight mb-4">
              A Multi-Speciality Hospital Built Around Patient Trust
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-4">
              {HOSPITAL_CONFIG.name} brings together specialist outpatient clinics, round-the-clock emergency medicine,
              and modern imaging diagnostics in a calm, accessible campus.
            </p>
            <p className="text-base text-slate-600 leading-relaxed mb-6">
              We believe great hospital care pairs medical expertise with clear communication—ensuring patients
              understand every test, diagnosis, and recovery milestone without feeling rushed.
            </p>
            <div className="p-5 rounded-xl bg-[#F5F8FC] border border-slate-200">
              <h3 className="font-display text-sm font-bold text-[#172B4D] mb-1.5">Our Commitment to Patients</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                From transparent appointment coordination to strict confidentiality of medical records, every workflow
                prioritises safety, comfort, and continuity of care.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 min-h-[300px]">
            <HospitalImage
              src={HOSPITAL_MEDIA.receptionAtrium}
              alt="Bright modern hospital reception atrium with welcoming seating"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Story & History */}
      <section className="py-16 lg:py-20 bg-[#F5F8FC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-[#0878C9] mb-2">Our Story & History</p>
            <h2 className="font-display text-3xl font-bold text-[#172B4D] tracking-tight">
              Two Decades of Growing With Our Community
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOSPITAL_MILESTONES.map((milestone) => (
              <div key={milestone.year} className="bg-white rounded-xl border border-slate-200 p-6">
                <p className="font-display text-2xl font-bold text-[#0878C9] tabular-nums mb-2">{milestone.year}</p>
                <h3 className="font-display text-base font-bold text-[#172B4D] mb-2">{milestone.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{milestone.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission, Vision, Philosophy & Core Values */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="p-6 rounded-2xl bg-[#F5F8FC] border border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-[#0878C9]/10 text-[#0878C9] flex items-center justify-center mb-4">
                <HeartHandshake className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#172B4D] mb-2">Our Mission</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                To deliver accessible, safe, and evidence-based multi-speciality care that improves long-term patient
                outcomes with empathy and clarity.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F5F8FC] border border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-[#16A085]/10 text-[#16A085] flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#172B4D] mb-2">Our Vision</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                To be the region’s most trusted community hospital—recognised for clinical precision, diagnostic speed,
                and respectful patient partnerships.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F5F8FC] border border-slate-200">
              <div className="w-10 h-10 rounded-lg bg-[#0878C9]/10 text-[#0878C9] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#172B4D] mb-2">Healthcare Philosophy</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Treat the whole person rather than an isolated symptom, combining preventive medicine with coordinated
                specialist intervention whenever needed.
              </p>
            </div>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#172B4D] mb-6">Core Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CORE_VALUES.map((val, idx) => (
              <div key={val.title} className="p-5 rounded-xl border border-slate-200 bg-white">
                <p className="text-xs font-semibold text-[#0878C9] tabular-nums mb-1">0{idx + 1}.</p>
                <h3 className="font-display text-base font-bold text-[#172B4D] mb-2">{val.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Medical Infrastructure & Technology */}
      <section className="py-16 lg:py-20 bg-[#F5F8FC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 min-h-[300px]">
            <HospitalImage
              src={HOSPITAL_MEDIA.diagnosticLab}
              alt="Modern diagnostic MRI scanner and clinical laboratory equipment"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0878C9] mb-2">
              <Cpu className="w-4 h-4" aria-hidden="true" />
              <span>Infrastructure & Medical Technology</span>
            </div>
            <h2 className="font-display text-3xl font-bold text-[#172B4D] tracking-tight mb-4">
              Precision Diagnostics & Modern Clinical Suites
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-6">
              Accurate diagnosis is the cornerstone of safe medical care. Our clinical campus integrates high-field
              imaging, automated pathology analysers, and sterile surgical suites to minimise wait times between testing
              and treatment.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {INFRASTRUCTURE_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-[#172B4D]">
                  <CheckCircle2 className="w-4 h-4 text-[#16A085] shrink-0 mt-1" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Hospital Environment & Gallery */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-[#16A085] mb-2">Hospital Environment</p>
            <h2 className="font-display text-3xl font-bold text-[#172B4D] tracking-tight">
              Inside Our Clinical Campus
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GALLERY_ITEMS.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setLightboxImage(item)}
                className="group text-left bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow focus-visible:outline-2 focus-visible:outline-[#0878C9]"
              >
                <div className="aspect-[4/3] bg-[#F5F8FC] overflow-hidden">
                  <HospitalImage
                    src={item.src}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-sm font-bold text-[#172B4D] mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Management & Leadership Team */}
      <section className="py-16 lg:py-20 bg-[#F5F8FC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-[#0878C9] mb-2">Clinical Governance</p>
            <h2 className="font-display text-3xl font-bold text-[#172B4D] tracking-tight">
              Medical Management & Leadership Team
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {LEADERSHIP_TEAM.map((leader) => (
              <div key={leader.name} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="aspect-[4/3] bg-[#F5F8FC] overflow-hidden">
                  <HospitalImage
                    src={leader.portrait}
                    alt={leader.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-6">
                  <p className="text-xs font-semibold text-[#16A085] mb-1">{leader.role}</p>
                  <h3 className="font-display text-lg font-bold text-[#172B4D] mb-2">{leader.name}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{leader.summary}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Achievements & Why Patients Trust Us */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0878C9] mb-2">
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>Achievements & Recognitions</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#172B4D] mb-3">
                Why Patients & Families Trust Our Care
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Continuous clinical audits, multidisciplinary case reviews, and responsive outpatient scheduling uphold
                safe outcomes across every department.
              </p>
            </div>
            <ul className="space-y-3">
              {RECOGNITIONS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#172B4D]">
                  <CheckCircle2 className="w-4 h-4 text-[#16A085] shrink-0 mt-1" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Appointment CTA */}
      <section className="py-14 bg-[#0878C9] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mb-1">
              Ready to Schedule Your Visit?
            </h2>
            <p className="text-sm sm:text-base text-blue-100">
              Book an appointment with any of our specialists or visit our campus in person.
            </p>
          </div>
          <Link
            to="/contact#appointment-form"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white text-[#0878C9] hover:bg-blue-50 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
          >
            <span>Book an Appointment</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-[#172B4D]/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.title}
        >
          <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="aspect-[16/10] bg-slate-100">
              <HospitalImage
                src={lightboxImage.src}
                alt={lightboxImage.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-[#172B4D]">{lightboxImage.title}</h3>
                <p className="text-sm text-slate-600">{lightboxImage.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close image preview"
                className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
