import { useState, useEffect } from 'react';
import { Plane, User, Menu, X, Phone } from 'lucide-react';
import { SHOW_HELICOPTERS } from '../../contexts/ConfigContext';
import { getPagePath, handleSpaLinkClick } from '../../lib/routes';
import ThemeToggle from './ui/ThemeToggle';

export type NavPage = 'home' | 'char-dham' | 'helicopters' | 'tours' | 'treks' | 'chalo-series' | 'search' | 'about-us' | 'pricing';

interface HeaderProps {
  onSignInClick: () => void;
  isLoggedIn: boolean;
  userName?: string;
  onProfileClick?: () => void;
  onNavigate: (page: NavPage) => void;
  currentPage?: string;
  isNight?: boolean;
  onThemeToggle?: (night: boolean) => void;
}

export function Header({
  onSignInClick,
  isLoggedIn,
  userName,
  onProfileClick,
  onNavigate,
  currentPage = 'home',
  isNight = false,
  onThemeToggle
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks: Array<{ label: string; page: NavPage }> = [
    { label: 'Home', page: 'home' },
    { label: 'Char Dham', page: 'char-dham' },
    ...(SHOW_HELICOPTERS ? [{ label: 'Helicopters', page: 'helicopters' as NavPage }] : []),
    { label: 'Tours', page: 'tours' },
    { label: 'Treks', page: 'treks' },
    { label: 'Chalo Series', page: 'chalo-series' },
    { label: 'About Us', page: 'about-us' },
    { label: 'Pricing', page: 'pricing' }
  ];

  const isActive = (page: NavPage) => currentPage === page;

  const handleNav = (page: NavPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const isHeroPage = ['home', 'tours', 'char-dham', 'helicopters', 'treks', 'chalo-series'].includes(currentPage);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-500 border-b`}
      style={{
        backgroundColor: (isHeroPage && !isScrolled) ? 'transparent' : 'var(--nav-bg)',
        color: 'var(--nav-text)',
        borderColor: (isHeroPage && !isScrolled) ? 'transparent' : 'var(--border)',
        backdropFilter: (isHeroPage && !isScrolled) ? 'none' : 'blur(12px)'
      }}
      role="banner"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-6">

          {/* Logo */}
          <a
            href={getPagePath('home')}
            onClick={(e) => handleSpaLinkClick(e, () => handleNav('home'))}
            className="flex items-center gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 rounded transition-all"
            aria-label="MapsMyWay — go to homepage"
          >
            <div className="header-logo-container w-10 h-10 flex items-center justify-center transition-all duration-500">
              <img src="/logo.webp" alt="MapsMyWay" width={128} height={128} className="w-8 h-8 object-contain" />
            </div>
            <span className={`header-brand-text text-[15px] font-bold tracking-tight transition-colors`}>MapsMyWay</span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1" role="navigation" aria-label="Main navigation">
            {navLinks.map((link) => {
              const active = isActive(link.page);
              return (
                <a
                  key={link.label}
                  href={getPagePath(link.page)}
                  onClick={(e) => handleSpaLinkClick(e, () => handleNav(link.page))}
                  aria-current={active ? 'page' : undefined}
                  className={[
                    'header-nav-link relative px-3 py-2 text-sm font-medium rounded transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30',
                    active ? 'active' : '',
                  ].join(' ')}
                >
                  {link.label}
                  {active && (
                    <span className={`absolute bottom-0 left-3 right-3 h-0.5 rounded-t transition-colors ${isNight ? 'bg-white' : 'bg-blue-600'}`} aria-hidden="true" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right actions: Contact numbers and Mobile hamburger */}
          <div className="flex items-center gap-6">
            {/* Contact Numbers */}
            <div className="hidden lg:flex items-center gap-4 text-[13px] font-medium">
              <a href="tel:+918938053133" className="header-contact-text flex items-center gap-1.5 hover:opacity-80 transition-all">
                <div className="header-icon-bg w-7 h-7 bg-white/10 rounded-full flex items-center justify-center transition-all">
                  <Phone className="header-contact-icon h-3.5 w-3.5" />
                </div>
                <span>+91 8938053133</span>
              </a>
              <a href="tel:+917023569502" className="header-contact-text flex items-center gap-1.5 hover:opacity-80 transition-all">
                <div className="header-icon-bg w-7 h-7 bg-white/10 rounded-full flex items-center justify-center transition-all">
                  <Phone className="header-contact-icon h-3.5 w-3.5" />
                </div>
                <span>+91 7023569502</span>
              </a>

              {onThemeToggle && (
                <div className="ml-2 flex items-center h-full">
                  <ThemeToggle isNight={isNight} onChange={onThemeToggle} />
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              className="header-hamburger md:hidden p-2 hover:bg-white/10 rounded-md transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div 
        className={`mobile-menu md:hidden border-t overflow-hidden transition-all duration-500 ease-in-out ${mobileMenuOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}
        style={{ 
          backgroundColor: 'var(--nav-bg)',
          backdropFilter: 'blur(20px)',
          borderColor: 'var(--border)'
        }}
        role="dialog" 
        aria-label="Mobile navigation"
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-1">
          {navLinks.map((link) => {
            const active = isActive(link.page);
            return (
              <a
                key={link.label}
                href={getPagePath(link.page)}
                onClick={(e) => handleSpaLinkClick(e, () => handleNav(link.page))}
                aria-current={active ? 'page' : undefined}
                className={[
                  'mobile-nav-link block w-full text-left px-4 py-3.5 text-[15px] font-medium rounded-xl transition-all duration-300',
                  active
                    ? 'bg-blue-600/15 text-blue-600 font-bold shadow-sm'
                    : 'hover:bg-white/5 opacity-80 hover:opacity-100',
                ].join(' ')}
                style={{ color: active ? '' : 'var(--nav-text)' }}
              >
                {link.label}
              </a>
            );
          })}
          
          {/* Mobile Theme Toggle & Contacts */}
          <div className="pt-6 mt-4 border-t flex flex-col gap-6" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between px-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 mb-1">Theme</span>
                <span className="text-xs font-medium opacity-70">{isNight ? 'Night Mode' : 'Day Mode'}</span>
              </div>
              {onThemeToggle && (
                <ThemeToggle isNight={isNight} onChange={onThemeToggle} />
              )}
            </div>
            
            <div className="px-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 mb-3 block">Quick Contact</span>
              <div className="grid grid-cols-1 gap-4">
                <a href="tel:+918938053133" className="flex items-center gap-3.5 text-[14px] font-medium opacity-80 hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-blue-600/10 flex items-center justify-center">
                    <Phone className="h-4 w-4 text-blue-600" />
                  </div>
                  <span>+91 8938053133</span>
                </a>
                <a href="tel:+917023569502" className="flex items-center gap-3.5 text-[14px] font-medium opacity-80 hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-blue-600/10 flex items-center justify-center">
                    <Phone className="h-4 w-4 text-blue-600" />
                  </div>
                  <span>+91 7023569502</span>
                </a>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
