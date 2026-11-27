import {Info, Search, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import DoctorCard from '../components/DoctorCard';
import PageBanner from '../components/PageBanner';
import SeoHead from '../components/SeoHead';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';
import {DOCTORS_DIRECTORY} from '../data/healthcareData';

export default function Doctors() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState('All');

  const specialities = useMemo(() => {
    const unique = Array.from(new Set(DOCTORS_DIRECTORY.map((d) => d.speciality)));
    return ['All', ...unique];
  }, []);

  const filteredDoctors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return DOCTORS_DIRECTORY.filter((doc) => {
      const matchesSpeciality = selectedSpeciality === 'All' || doc.speciality === selectedSpeciality;
      const matchesQuery =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        doc.speciality.toLowerCase().includes(query) ||
        doc.qualifications.toLowerCase().includes(query) ||
        doc.areasOfExpertise.some((area) => area.toLowerCase().includes(query));
      return matchesSpeciality && matchesQuery;
    });
  }, [searchQuery, selectedSpeciality]);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `Medical Specialists at ${HOSPITAL_CONFIG.name}`,
      itemListElement: DOCTORS_DIRECTORY.map((doc, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Physician',
          name: doc.name,
          medicalSpecialty: doc.speciality,
          description: doc.shortBio,
          url: `${window.location.origin}/doctors/${doc.slug}`,
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/`},
        {'@type': 'ListItem', position: 2, name: 'Our Doctors', item: `${window.location.origin}/doctors`},
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title={`Our Doctors & Specialists | ${HOSPITAL_CONFIG.name}`}
        description="Search our directory of board-certified doctors by name or speciality, view qualifications and clinic hours, and request an appointment."
        path="/doctors"
        structuredData={structuredData}
      />

      <PageBanner
        title="Our Doctors & Clinical Specialists"
        description="Search our medical team by name, clinical speciality, or area of expertise and book a consultation directly."
        breadcrumbs={[{label: 'Our Doctors'}]}
      />

      <section className="py-12 lg:py-16 bg-[#F5F8FC] min-h-[65vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Search and Filter Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 mb-8 space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search doctor by name, qualification, or focus..."
                  aria-label="Search doctors by name"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0878C9] focus:ring-2 focus:ring-[#0878C9]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear doctor search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <p className="text-sm text-slate-600 tabular-nums">
                Showing {filteredDoctors.length} of {DOCTORS_DIRECTORY.length} physicians
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              {specialities.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setSelectedSpeciality(spec)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                    selectedSpeciality === spec
                      ? 'bg-[#0878C9] text-white'
                      : 'bg-[#F5F8FC] text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          {/* Doctor Grid */}
          {filteredDoctors.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} showFullDetails />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <p className="font-display text-lg font-bold text-[#172B4D] mb-2">No matching specialists found</p>
              <p className="text-sm text-slate-600 mb-5">
                Try clearing your search term or selecting “All” specialities.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSpeciality('All');
                }}
                className="px-4 py-2.5 rounded-lg bg-[#0878C9] text-white text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Placeholder Credential Notice */}
          <div className="mt-10 p-4 rounded-xl bg-white border border-slate-200 flex items-start gap-3 text-xs text-slate-600">
            <Info className="w-4 h-4 text-[#0878C9] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Editable Template Profiles: The 8 physician profiles above represent sample specialist entries designed
              for hospital customization. Replace names, degrees, and clinic timings in{' '}
              <code className="font-mono text-[#172B4D]">src/data/healthcareData.ts</code> before production launch.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
