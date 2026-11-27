import {ArrowRight, Clock, Globe} from 'lucide-react';
import {Link} from 'react-router-dom';
import type {DoctorProfile} from '../data/healthcareData';
import HospitalImage from './HospitalImage';

interface DoctorCardProps {
  doctor: DoctorProfile;
  showFullDetails?: boolean;
}

export default function DoctorCard({doctor, showFullDetails = false}: DoctorCardProps) {
  return (
    <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="aspect-[4/4.3] bg-[#F5F8FC] overflow-hidden">
          <HospitalImage
            src={doctor.portrait}
            alt={`${doctor.name}, ${doctor.speciality} specialist`}
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#16A085] mb-1">
            {doctor.speciality} · <span className="tabular-nums">{doctor.experienceYears} Years Experience</span>
          </p>
          <h3 className="font-display text-lg font-bold text-[#172B4D] mb-1">
            <Link to={`/doctors/${doctor.slug}`} className="hover:text-[#0878C9] transition-colors">
              {doctor.name}
            </Link>
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed mb-3">{doctor.qualifications}</p>

          {showFullDetails && (
            <div className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
              <p className="flex items-start gap-2">
                <Clock className="w-3.5 h-3.5 text-[#0878C9] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="tabular-nums">{doctor.availability}</span>
              </p>
              <p className="flex items-start gap-2">
                <Globe className="w-3.5 h-3.5 text-[#16A085] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Languages: {doctor.languages.join(', ')}</span>
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex items-center gap-2.5">
        <Link
          to={`/contact?specialty=${encodeURIComponent(doctor.speciality)}&doctor=${encodeURIComponent(doctor.name)}#appointment-form`}
          className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
        >
          Book Appointment
        </Link>
        {showFullDetails && (
          <Link
            to={`/doctors/${doctor.slug}`}
            aria-label={`View full profile for ${doctor.name}`}
            className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg border border-slate-200 hover:bg-[#F5F8FC] text-[#172B4D] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <span>Profile</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}
