import {ChevronLeft, ChevronRight, Quote, Star} from 'lucide-react';
import {useState} from 'react';
import {PATIENT_TESTIMONIALS} from '../data/healthcareData';

export default function TestimonialSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = PATIENT_TESTIMONIALS.length;
  const current = PATIENT_TESTIMONIALS[activeIndex];

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex-1">
          <div className="flex items-center gap-1 text-amber-500 mb-4" aria-label={`${current.rating} out of 5 stars`}>
            {Array.from({length: current.rating}).map((_, idx) => (
              <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
            ))}
          </div>

          <blockquote className="relative">
            <Quote className="w-8 h-8 text-[#0878C9]/15 mb-3" aria-hidden="true" />
            <p className="text-lg sm:text-xl text-[#172B4D] leading-relaxed font-medium mb-6">
              “{current.quote}”
            </p>
          </blockquote>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#0878C9] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
              {current.initials}
            </div>
            <div>
              <p className="font-display font-bold text-[#172B4D] text-sm sm:text-base">{current.patientName}</p>
              <p className="text-xs text-slate-500">
                {current.department} · {current.visitContext}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between lg:flex-col lg:items-end gap-4 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="w-11 h-11 rounded-lg border border-slate-200 hover:border-[#0878C9] hover:text-[#0878C9] flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="w-11 h-11 rounded-lg border border-slate-200 hover:border-[#0878C9] hover:text-[#0878C9] flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2" role="tablist" aria-label="Choose testimonial">
            {PATIENT_TESTIMONIALS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`View testimonial from ${item.patientName}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === activeIndex ? 'w-7 bg-[#0878C9]' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
