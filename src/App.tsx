import {useEffect} from 'react';
import {BrowserRouter, Route, Routes, useLocation} from 'react-router-dom';
import Footer from './components/Footer';
import Header from './components/Header';
import WhatsAppButton from './components/WhatsAppButton';
import About from './pages/About';
import Admin from './pages/Admin';
import Contact from './pages/Contact';
import DoctorProfile from './pages/DoctorProfile';
import Doctors from './pages/Doctors';
import Home from './pages/Home';
import Services from './pages/Services';

function ScrollManager() {
  const {pathname, hash} = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({behavior: 'smooth'});
        return;
      }
    }
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [pathname, hash]);

  return null;
}

function AppShell() {
  const {pathname} = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#172B4D]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0878C9] focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      {!isAdminRoute && <Header />}
      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:slug" element={<DoctorProfile />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsAppButton />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <AppShell />
    </BrowserRouter>
  );
}
