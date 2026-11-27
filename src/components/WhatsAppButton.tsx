import {ArrowUp, MessageCircle} from 'lucide-react';
import {useEffect, useState} from 'react';
import {buildWhatsAppUrl} from '../utils/whatsapp';

export default function WhatsAppButton() {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="w-11 h-11 rounded-full bg-white text-[#172B4D] border border-slate-200 shadow-md hover:bg-[#F5F8FC] hover:text-[#0878C9] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#0878C9]"
        >
          <ArrowUp className="w-5 h-5" aria-hidden="true" />
        </button>
      )}

      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with hospital coordination desk on WhatsApp"
        className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#16A085] hover:bg-[#12826C] text-white shadow-lg transition-transform hover:-translate-y-0.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A085]"
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp Enquiry</span>
      </a>
    </div>
  );
}
