import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { SCHOOL_LOGO_URL } from '../data/demoContent';
import { useSchool } from '../context/SchoolContext';

const SCHOOL_SUBPAGES = [
  { label: 'Nursery School', to: '/nursery', desc: 'Early years Montessori & phonics foundation' },
  { label: 'Primary School', to: '/primary', desc: 'Literacy, numeracy, science & character' },
  { label: 'Secondary School', to: '/secondary', desc: 'JSS & SSS WAEC / NECO excellence' },
  { label: 'Academics Overview', to: '/academics', desc: 'Curriculum, STEM labs & co-curriculars' },
];

export function Layout() {
  const { settings, isAdmin, adminCheckLoading } = useSchool();
  const location = useLocation();
  const [schoolsOpen, setSchoolsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close menus and scroll to top on client-side navigation
  useEffect(() => {
    setSchoolsOpen(false);
    setMobileOpen(false);
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.search, location.hash]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSchoolsOpen(false);
        setMobileOpen(false);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSchoolsOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isSchoolsActive = ['/nursery', '/primary', '/secondary', '/academics'].includes(
    location.pathname,
  );

  return (
    <div className="w-full min-w-0 max-w-full min-h-screen flex flex-col bg-[#F8FAF8] text-[#102016]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D4E2D8]">
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Single-line Brand */}
          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 lg:flex-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-lg"
          >
            <img
              src={SCHOOL_LOGO_URL}
              alt={`${settings.schoolName} crest`}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-[#D4E2D8] bg-white shrink-0"
              referrerPolicy="no-referrer"
            />
            <span className="font-serif text-[clamp(0.72rem,2.7vw,1.125rem)] leading-tight font-bold tracking-tight text-[#0B3B20] min-w-0 whitespace-normal sm:whitespace-nowrap">
              {settings.schoolName}
            </span>
          </Link>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#33473A]"
          >
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'border-[#15803D] text-[#0B3B20] font-semibold'
                    : 'border-transparent hover:text-[#0B3B20] hover:border-[#15803D]/40'
                }`
              }
            >
              About Us
            </NavLink>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={schoolsOpen}
                aria-haspopup="menu"
                onClick={() => setSchoolsOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 cursor-pointer ${
                  isSchoolsActive
                    ? 'border-[#15803D] text-[#0B3B20] font-semibold'
                    : 'border-transparent hover:text-[#0B3B20] hover:border-[#15803D]/40'
                }`}
              >
                <span>Schools</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    schoolsOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {schoolsOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-3 w-72 bg-white border border-[#D4E2D8] rounded-xl shadow-lg p-2 z-50"
                >
                  {SCHOOL_SUBPAGES.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      onClick={() => setSchoolsOpen(false)}
                      className="block px-3.5 py-2.5 rounded-lg hover:bg-[#EFF5F0] transition-colors"
                    >
                      <div className="text-sm font-semibold text-[#0B3B20]">{item.label}</div>
                      <div className="text-xs text-[#5C7163] mt-0.5">{item.desc}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <NavLink
              to="/gallery"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'border-[#15803D] text-[#0B3B20] font-semibold'
                    : 'border-transparent hover:text-[#0B3B20] hover:border-[#15803D]/40'
                }`
              }
            >
              Gallery
            </NavLink>

            <NavLink
              to="/news"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'border-[#15803D] text-[#0B3B20] font-semibold'
                    : 'border-transparent hover:text-[#0B3B20] hover:border-[#15803D]/40'
                }`
              }
            >
              News &amp; Events
            </NavLink>

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'border-[#15803D] text-[#0B3B20] font-semibold'
                    : 'border-transparent hover:text-[#0B3B20] hover:border-[#15803D]/40'
                }`
              }
            >
              Contact Us
            </NavLink>
          </nav>

          {/* Zone 3: Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/admissions"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#0B3B20] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#15803D]"
            >
              Apply Now
            </Link>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden relative z-[60] inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#D4E2D8] bg-white text-[#0B3B20] shrink-0 hover:bg-[#EFF5F0] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden absolute left-0 right-0 top-full z-50 border-t border-[#D4E2D8] bg-white px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto shadow-xl"
          >
            {[
              { label: 'Home', to: '/' },
              { label: 'About Us', to: '/about' },
              { label: 'Nursery School', to: '/nursery' },
              { label: 'Primary School', to: '/primary' },
              { label: 'Secondary School', to: '/secondary' },
              { label: 'Academics', to: '/academics' },
              { label: 'Admissions', to: '/admissions' },
              { label: 'Check Student Result', to: '/check-result' },
              { label: 'School Gallery', to: '/gallery' },
              { label: 'News and Events', to: '/news' },
              { label: 'Contact Us', to: '/contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EFF5F0] text-[#0B3B20] font-semibold'
                      : 'text-[#33473A] hover:bg-[#F8FAF8]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {isAdmin && !adminCheckLoading && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-[#EFF5F0] text-[#0B3B20] font-semibold' : 'text-[#33473A] hover:bg-[#F8FAF8]'}`}
              >
                Admin Dashboard
              </NavLink>
            )}
          </nav>
        )}
      </header>

      <main className="w-full min-w-0 flex-1">
        <Outlet />
      </main>

      {/* Institutional Footer */}
      <footer className="bg-[#0B3B20] text-white border-t border-[#155E34]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={SCHOOL_LOGO_URL}
                  alt={`${settings.schoolName} crest`}
                  className="w-12 h-12 rounded-full object-cover bg-white border border-white/25"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h2 className="font-serif text-lg font-semibold leading-tight text-white">
                    {settings.schoolName}
                  </h2>
                  <p className="text-xs tracking-widest uppercase text-[#A7F3D0] mt-0.5">
                    {settings.motto}
                  </p>
                </div>
              </div>
              <p className="text-sm text-white/80 leading-relaxed max-w-xs">
                Nurturing Nigerian scholars in academic excellence, moral discipline, and Christian values from Nursery through Secondary school.
              </p>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#A7F3D0] mb-4">
                School Sections
              </h3>
              <ul className="space-y-2.5 text-sm text-white/85">
                <li>
                  <Link to="/nursery" className="hover:text-white transition-colors">
                    Nursery School
                  </Link>
                </li>
                <li>
                  <Link to="/primary" className="hover:text-white transition-colors">
                    Primary School
                  </Link>
                </li>
                <li>
                  <Link to="/secondary" className="hover:text-white transition-colors">
                    Secondary School
                  </Link>
                </li>
                <li>
                  <Link to="/academics" className="hover:text-white transition-colors">
                    Academics &amp; Curriculum
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#A7F3D0] mb-4">
                Explore &amp; Admissions
              </h3>
              <ul className="space-y-2.5 text-sm text-white/85">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Us &amp; Heritage
                  </Link>
                </li>
                <li>
                  <Link to="/admissions" className="hover:text-white transition-colors">
                    Online Admissions Portal
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="hover:text-white transition-colors">
                    School Photo Gallery
                  </Link>
                </li>
                <li>
                  <Link to="/news" className="hover:text-white transition-colors">
                    News &amp; Events
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-white transition-colors text-[#A7F3D0]">
                    Administrator Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#A7F3D0] mb-4">
                Campus Information
              </h3>
              <dl className="space-y-2.5 text-sm text-white/85">
                <div>
                  <dt className="text-xs text-white/60">Address</dt>
                  <dd className="leading-relaxed">{settings.address}</dd>
                </div>
                <div>
                  <dt className="text-xs text-white/60">Telephone</dt>
                  <dd className="tabular-nums">{settings.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-white/60">Email</dt>
                  <dd className="break-all">{settings.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-white/60">Office Hours</dt>
                  <dd>{settings.officeHours}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/70">
            <p>
              &copy; {new Date().getFullYear()} {settings.schoolName}. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link to="/admissions" className="hover:text-white transition-colors">
                Admissions {settings.academicSession}
              </Link>
              <span aria-hidden="true">&middot;</span>
              <Link to="/admin" className="hover:text-white transition-colors">
                Staff Admin Login
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
