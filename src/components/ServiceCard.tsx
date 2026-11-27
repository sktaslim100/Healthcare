import {ArrowRight, CheckCircle2} from 'lucide-react';
import {Link} from 'react-router-dom';
import type {MedicalService} from '../data/healthcareData';
import HospitalImage from './HospitalImage';
import ServiceIcon from './ServiceIcon';

interface ServiceCardProps {
  service: MedicalService;
  variant?: 'compact' | 'detailed';
  onLearnMore?: (service: MedicalService) => void;
}

export default function ServiceCard({service, variant = 'compact', onLearnMore}: ServiceCardProps) {
  if (variant === 'compact') {
    return (
      <article className="group bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0878C9]/40 hover:shadow-md">
        <div>
          <div className="w-12 h-12 rounded-xl bg-[#0878C9]/10 text-[#0878C9] flex items-center justify-center mb-5 group-hover:bg-[#0878C9] group-hover:text-white transition-colors">
            <ServiceIcon name={service.iconName} className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-[#172B4D] mb-2">{service.title}</h3>
          <p className="text-sm text-slate-600 leading-relaxed mb-5">{service.shortDescription}</p>
        </div>
        <Link
          to={`/services?specialty=${service.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878C9] hover:text-[#0662A6] transition-colors"
        >
          <span>Learn More</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </article>
    );
  }

  return (
    <article
      id={service.slug}
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col transition-shadow hover:shadow-md"
    >
      {service.image && (
        <div className="aspect-[16/9] bg-[#F5F8FC] overflow-hidden">
          <HospitalImage
            src={service.image}
            alt={`${service.title} clinical care at St. Jude's Hospital`}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#0878C9]/10 text-[#0878C9] flex items-center justify-center shrink-0">
              <ServiceIcon name={service.iconName} className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#16A085]">{service.category}</p>
              <h3 className="font-display text-xl font-bold text-[#172B4D]">{service.title}</h3>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed mb-4">{service.fullDescription}</p>

          <div className="mb-4">
            <h4 className="text-xs font-semibold text-[#172B4D] mb-2">Common Conditions Treated</h4>
            <ul className="space-y-1.5">
              {service.conditionsTreated.slice(0, 3).map((condition) => (
                <li key={condition} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-[#16A085] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{condition}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-500 mb-5">
            Consultation options: {service.consultationOptions.join(' · ')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
          <Link
            to={`/contact?specialty=${encodeURIComponent(service.title)}#appointment-form`}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Book Appointment
          </Link>
          {onLearnMore && (
            <button
              type="button"
              onClick={() => onLearnMore(service)}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-[#0878C9] hover:bg-[#F5F8FC] transition-colors whitespace-nowrap"
            >
              <span>Learn More</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
