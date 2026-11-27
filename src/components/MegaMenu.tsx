import {Ambulance, ArrowRight, FlaskConical, ShieldCheck, Stethoscope} from 'lucide-react';
import {Link} from 'react-router-dom';
import {MEDICAL_SERVICES} from '../data/healthcareData';
import ServiceIcon from './ServiceIcon';

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MegaMenu({isOpen, onClose}: MegaMenuProps) {
  if (!isOpen) return null;

  const specialities = MEDICAL_SERVICES.filter((s) => s.category === 'Medical Specialities').slice(0, 8);
  const diagnostics = MEDICAL_SERVICES.filter((s) => s.category === 'Diagnostic Services');
  const preventiveAndEmergency = MEDICAL_SERVICES.filter((s) => s.category === 'Preventive & Emergency');

  return (
    <div
      className="absolute left-0 right-0 top-full bg-white border-t border-b border-slate-200 shadow-lg z-50"
      role="region"
      aria-label="Medical Services Menu"
    >
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-12 gap-8">
        {/* Column 1-2: Medical Specialities */}
        <div className="col-span-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0878C9] tracking-wide mb-4">
            <Stethoscope className="w-4 h-4" aria-hidden="true" />
            <span>Medical Specialities</span>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            {specialities.map((service) => (
              <Link
                key={service.id}
                to={`/services?specialty=${service.slug}`}
                onClick={onClose}
                className="group flex items-start gap-3 p-2.5 rounded-lg hover:bg-[#F5F8FC] transition-colors"
              >
                <div className="mt-0.5 w-8 h-8 rounded-lg bg-[#0878C9]/10 text-[#0878C9] flex items-center justify-center shrink-0 group-hover:bg-[#0878C9] group-hover:text-white transition-colors">
                  <ServiceIcon name={service.iconName} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#172B4D] group-hover:text-[#0878C9] transition-colors">
                    {service.title}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1">{service.shortDescription}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Column 3: Diagnostic Services */}
        <div className="col-span-3 border-l border-slate-100 pl-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0878C9] tracking-wide mb-4">
            <FlaskConical className="w-4 h-4" aria-hidden="true" />
            <span>Diagnostic Services</span>
          </div>
          <div className="space-y-3">
            {diagnostics.map((service) => (
              <Link
                key={service.id}
                to={`/services?specialty=${service.slug}`}
                onClick={onClose}
                className="group flex items-start gap-3 p-2.5 rounded-lg hover:bg-[#F5F8FC] transition-colors"
              >
                <div className="mt-0.5 w-8 h-8 rounded-lg bg-[#16A085]/10 text-[#16A085] flex items-center justify-center shrink-0 group-hover:bg-[#16A085] group-hover:text-white transition-colors">
                  <ServiceIcon name={service.iconName} className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#172B4D] group-hover:text-[#0878C9] transition-colors">
                    {service.title}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-2">{service.shortDescription}</p>
                </div>
              </Link>
            ))}
            <Link
              to="/services"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878C9] hover:text-[#0662A6] pt-2 px-2.5"
            >
              <span>View all 15 departments</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Column 4: Preventive & Emergency */}
        <div className="col-span-3 border-l border-slate-100 pl-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#16A085] tracking-wide mb-4">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Emergency & Preventive</span>
            </div>
            <div className="space-y-3">
              {preventiveAndEmergency.map((service) => (
                <Link
                  key={service.id}
                  to={`/services?specialty=${service.slug}`}
                  onClick={onClose}
                  className="group flex items-start gap-3 p-2.5 rounded-lg hover:bg-[#F5F8FC] transition-colors"
                >
                  <div
                    className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      service.slug === 'emergency-care'
                        ? 'bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white'
                        : 'bg-[#16A085]/10 text-[#16A085] group-hover:bg-[#16A085] group-hover:text-white'
                    }`}
                  >
                    <ServiceIcon name={service.iconName} className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#172B4D] group-hover:text-[#0878C9] transition-colors">
                      {service.title}
                    </p>
                    <p className="text-xs text-slate-500 line-clamp-2">{service.shortDescription}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-[#F5F8FC] border border-slate-200">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#172B4D] mb-1">
              <Ambulance className="w-4 h-4 text-rose-600" aria-hidden="true" />
              <span>24/7 Acute Trauma Desk</span>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Immediate physician triage and ambulance support round the clock.
            </p>
            <Link
              to="/contact#appointment-form"
              onClick={onClose}
              className="inline-flex items-center justify-center w-full px-3 py-2 text-xs font-semibold text-white bg-[#0878C9] hover:bg-[#0662A6] rounded-lg transition-colors"
            >
              Book Specialist Visit
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
