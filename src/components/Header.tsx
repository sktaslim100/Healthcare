import {
  ChevronDown,
  Clock,
  Cross,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
  Youtube,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {Link, NavLink, useLocation} from 'react-router-dom';
import {HOSPITAL_CONFIG} from '../config/hospitalConfig';
import {MEDICAL_SERVICES} from '../data/healthcareData';
import MegaMenu from './MegaMenu';

export default function Header() {
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimer = useRef<number | null>(null);
  const location = useLocation();

  useEffect(() => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMegaMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMegaMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const openMegaMenu = () => {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setMegaMenuOpen(true);
  };

  const scheduleCloseMegaMenu = () => {
    hoverCloseTimer.current = window.setTimeout(() => {
      setMegaMenuOpen(false);
    }, 150);
  };

  const navLinkClass = ({isActive}: {isActive: boolean}) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      isActive
        ? 'text-[#0878C9] border-[#0878C9]'
        : 'text-[#172B4D] border-transparent hover:text-[#0878C9]'
    }`;

  return (
    <>
      {/* Top Information Bar (scrolls naturally above sticky nav) */}
      <div className="bg-[#172B4D] text-slate-200 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <a
              href={HOSPITAL_CONFIG.contact.emergencyPhoneHref}
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#16A085] transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#16A085]" aria-hidden="true" />
              <span>Emergency 24/7: {HOSPITAL_CONFIG.contact.emergencyPhoneDisplay}</span>
            </a>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#0878C9]" aria-hidden="true" />
              <span>{HOSPITAL_CONFIG.hours.opd}</span>
            </span>
            <a
              href={`mailto:${HOSPITAL_CONFIG.contact.email}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#0878C9]" aria-hidden="true" />
              <span>{HOSPITAL_CONFIG.contact.email}</span>
            </a>
            <Link
              to="/contact#campus-map"
              className="hidden xl:inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#16A085]" aria-hidden="true" />
              <span>{HOSPITAL_CONFIG.address.line1}, {HOSPITAL_CONFIG.address.city}</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={HOSPITAL_CONFIG.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow on Facebook"
              className="text-slate-300 hover:text-white transition-colors"
            >
              <Facebook className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={HOSPITAL_CONFIG.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow on Instagram"
              className="text-slate-300 hover:text-white transition-colors"
            >
              <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={HOSPITAL_CONFIG.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow on LinkedIn"
              className="text-slate-300 hover:text-white transition-colors"
            >
              <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={HOSPITAL_CONFIG.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Subscribe on YouTube"
              className="text-slate-300 hover:text-white transition-colors"
            >
              <Youtube className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Sticky 3-Zone Header */}
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-shadow ${
          isScrolled ? 'shadow-sm' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 lg:h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0878C9] rounded-md"
          >
            <span className="w-9 h-9 rounded-lg bg-[#0878C9] text-white flex items-center justify-center shrink-0">
              <Cross className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#172B4D]">
              {HOSPITAL_CONFIG.shortName}
            </span>
          </Link>

          {/* Zone 2: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>

            <div
              className="relative flex items-center"
              onMouseEnter={openMegaMenu}
              onMouseLeave={scheduleCloseMegaMenu}
            >
              <NavLink to="/services" className={navLinkClass}>
                Our Services
              </NavLink>
              <button
                type="button"
                aria-expanded={megaMenuOpen}
                aria-label="Toggle Services Menu"
                onClick={() => setMegaMenuOpen((prev) => !prev)}
                className="ml-1 p-1 text-[#172B4D] hover:text-[#0878C9] rounded focus-visible:outline-2 focus-visible:outline-[#0878C9]"
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${megaMenuOpen ? 'rotate-180 text-[#0878C9]' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <NavLink to="/doctors" className={navLinkClass}>
              Our Doctors
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact Us
            </NavLink>
          </nav>

          {/* Zone 3: Primary CTA + Mobile Hamburger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact#appointment-form"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-[#0878C9] hover:bg-[#0662A6] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0878C9]"
            >
              Book Appointment
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-[#172B4D] hover:bg-[#F5F8FC] transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Desktop Services Mega Menu */}
        <div onMouseEnter={openMegaMenu} onMouseLeave={scheduleCloseMegaMenu}>
          <MegaMenu isOpen={megaMenuOpen} onClose={() => setMegaMenuOpen(false)} />
        </div>
      </header>

      {/* Mobile Slide-In Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <div
            className="fixed inset-0 bg-[#172B4D]/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200">
              <span className="font-display font-bold text-[#172B4D]">{HOSPITAL_CONFIG.shortName}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-[#F5F8FC]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-5 py-5 space-y-1">
              <NavLink
                to="/"
                end
                className={({isActive}) =>
                  `block px-3 py-3 rounded-lg text-base font-medium ${
                    isActive ? 'bg-[#F5F8FC] text-[#0878C9]' : 'text-[#172B4D] hover:bg-[#F5F8FC]'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/about"
                className={({isActive}) =>
                  `block px-3 py-3 rounded-lg text-base font-medium ${
                    isActive ? 'bg-[#F5F8FC] text-[#0878C9]' : 'text-[#172B4D] hover:bg-[#F5F8FC]'
                  }`
                }
              >
                About Us
              </NavLink>

              <div>
                <div className="flex items-center justify-between">
                  <NavLink
                    to="/services"
                    className={({isActive}) =>
                      `flex-1 px-3 py-3 rounded-lg text-base font-medium ${
                        isActive ? 'bg-[#F5F8FC] text-[#0878C9]' : 'text-[#172B4D] hover:bg-[#F5F8FC]'
                      }`
                    }
                  >
                    Our Services
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => setMobileServicesOpen((prev) => !prev)}
                    aria-expanded={mobileServicesOpen}
                    aria-label="Expand medical services submenu"
                    className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-[#F5F8FC]"
                  >
                    <ChevronDown
                      className={`w-5 h-5 transition-transform ${mobileServicesOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {mobileServicesOpen && (
                  <div className="mt-1 ml-3 pl-3 border-l border-slate-200 space-y-1">
                    {MEDICAL_SERVICES.map((service) => (
                      <Link
                        key={service.id}
                        to={`/services?specialty=${service.slug}`}
                        className="block px-3 py-2 text-sm text-slate-600 hover:text-[#0878C9] rounded-md"
                      >
                        {service.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <NavLink
                to="/doctors"
                className={({isActive}) =>
                  `block px-3 py-3 rounded-lg text-base font-medium ${
                    isActive ? 'bg-[#F5F8FC] text-[#0878C9]' : 'text-[#172B4D] hover:bg-[#F5F8FC]'
                  }`
                }
              >
                Our Doctors
              </NavLink>
              <NavLink
                to="/contact"
                className={({isActive}) =>
                  `block px-3 py-3 rounded-lg text-base font-medium ${
                    isActive ? 'bg-[#F5F8FC] text-[#0878C9]' : 'text-[#172B4D] hover:bg-[#F5F8FC]'
                  }`
                }
              >
                Contact Us
              </NavLink>
            </nav>

            <div className="p-5 border-t border-slate-200 space-y-3 bg-[#F5F8FC]">
              <Link
                to="/contact#appointment-form"
                className="flex items-center justify-center w-full py-3 px-4 rounded-lg bg-[#0878C9] hover:bg-[#0662A6] text-white font-semibold text-sm transition-colors"
              >
                Book Appointment
              </Link>
              <a
                href={HOSPITAL_CONFIG.contact.emergencyPhoneHref}
                className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg border border-slate-300 bg-white text-[#172B4D] font-semibold text-sm tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#16A085]" aria-hidden="true" />
                <span>Emergency: {HOSPITAL_CONFIG.contact.emergencyPhoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
