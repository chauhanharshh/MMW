import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { ConfigProvider } from '../contexts/ConfigContext';
import { HelmetProvider } from 'react-helmet-async';

import { Header, type NavPage } from './components/header';
import { Footer } from './components/footer';
import { PromoBanner } from './components/promo-banner';
import { AuthModal } from './components/auth-modal';
import type { SearchParams } from './components/hero-section';
import { ImageLightboxProvider } from './components/ui/image-lightbox';
import { EnquiryModal } from './components/service/EnquiryModal';
import { Skeleton } from './components/ui/skeleton';

// Lazy-loaded components
const LandingPage = lazy(() => import('./components/pages/landing-page').then(m => ({ default: m.LandingPage })));
const CharDhamPage = lazy(() => import('./components/pages/char-dham-page').then(m => ({ default: m.CharDhamPage })));
const HelicoptersPage = lazy(() => import('./components/pages/helicopters-page').then(m => ({ default: m.HelicoptersPage })));
const ToursPage = lazy(() => import('./components/pages/tours-page').then(m => ({ default: m.ToursPage })));
const TreksPage = lazy(() => import('./components/pages/treks-page').then(m => ({ default: m.TreksPage })));
const ChaloSeriesPage = lazy(() => import('./components/pages/chalo-series-page').then(m => ({ default: m.ChaloSeriesPage })));
const ChaloSeriesGuidePage = lazy(() => import('./components/pages/chalo-series-guide-page').then(m => ({ default: m.ChaloSeriesGuidePage })));
const TrekGuidePage = lazy(() => import('./components/pages/trek-guide-page').then(m => ({ default: m.TrekGuidePage })));
const SearchResults = lazy(() => import('./components/pages/search-results').then(m => ({ default: m.SearchResults })));
const BookingPage = lazy(() => import('./components/pages/booking-page').then(m => ({ default: m.BookingPage })));
const UserDashboard = lazy(() => import('./components/pages/user-dashboard').then(m => ({ default: m.UserDashboard })));
const OperatorDashboard = lazy(() => import('./components/pages/operator-dashboard').then(m => ({ default: m.OperatorDashboard })));
const AdminDashboard = lazy(() => import('./components/pages/admin-dashboard').then(m => ({ default: m.AdminDashboard })));
const AdminLoginPage = lazy(() => import('./components/pages/admin-login-page').then(m => ({ default: m.AdminLoginPage })));
const OperatorRegister = lazy(() => import('./components/pages/operator-register').then(m => ({ default: m.OperatorRegister })));

// New Static Pages
const AboutUs = lazy(() => import('../pages/AboutUs'));
const OurServices = lazy(() => import('../pages/OurServices'));
const Pricing = lazy(() => import('../pages/Pricing'));
const PartnerWithUs = lazy(() => import('../pages/PartnerWithUs'));
const HelpCenter = lazy(() => import('../pages/HelpCenter'));
const Terms = lazy(() => import('../pages/Terms'));
const PrivacyPolicy = lazy(() => import('../pages/PrivacyPolicy'));
const CancellationPolicy = lazy(() => import('../pages/CancellationPolicy'));
const FAQs = lazy(() => import('../pages/FAQs'));

// Loading Fallback (Page Skeleton)
const PageLoader = () => (
  <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-500">
    {/* Hero Skeleton */}
    <Skeleton className="h-[40vh] w-full rounded-2xl" />

    <div className="space-y-4">
      {/* Title & Subtitle Skeleton */}
      <Skeleton className="h-10 w-1/3 rounded-lg" />
      <Skeleton className="h-6 w-1/2 rounded-lg" />
    </div>

    {/* Content Cards Skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-6 w-3/4 rounded-lg" />
          <Skeleton className="h-4 w-1/2 rounded-lg" />
        </div>
      ))}
    </div>
  </div>
);


type PageType =
  | 'home'
  | 'char-dham'
  | 'helicopters'
  | 'tours'
  | 'treks'
  | 'chalo-series'
  | 'chalo-series-guide'
  | 'trek-guide'
  | 'search'
  | 'booking'
  | 'user-dashboard'
  | 'operator-dashboard'
  | 'admin-dashboard'
  | 'admin-login'
  | 'operator-register'
  | 'about-us'
  | 'services'
  | 'pricing'
  | 'partner-with-us'
  | 'help-center'
  | 'terms'
  | 'privacy'
  | 'cancellation'
  | 'faqs';


// Re-export for convenience
export type { SearchParams };

// Selected route carried from SearchResults → BookingPage
export interface SelectedRoute {
  _id: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  basePrice: number;
  currency: string;
  totalSeats: number;
  availableSeats: number;
  operator: { _id: string; companyName: string };
}

// Pages that are purely public — auto-navigation is allowed from these
const PUBLIC_PAGES: PageType[] = [
  'home', 'char-dham', 'helicopters', 'tours', 'treks', 'chalo-series', 'chalo-series-guide', 'trek-guide', 'search', 'operator-register', 'admin-login',
  'about-us', 'services', 'pricing', 'partner-with-us', 'help-center', 'terms', 'privacy', 'cancellation', 'faqs'
];


// Pages that suppress the global Header/Footer chrome
const FULL_SCREEN_PAGES: PageType[] = ['operator-dashboard', 'admin-dashboard', 'admin-login'];

function AppInner() {
  const { firebaseUser, profile, logout, loading, adminAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [searchParams, setSearchParams] = useState<SearchParams>({ from: '', to: '', date: '', seats: 1 });
  const [selectedRoute, setSelectedRoute] = useState<SelectedRoute | null>(null);
  const [chaloSeriesSlug, setChaloSeriesSlug] = useState<string | null>(null);
  const [trekSlug, setTrekSlug] = useState<string | null>(null);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [enquiryPackage, setEnquiryPackage] = useState('');
  const [forcedHour, setForcedHour] = useState(-1);
  const [currentPeriod, setCurrentPeriod] = useState('AFTERNOON');

  // Time-based theme logic
  useEffect(() => {
    const getPeriod = (hour: number) => {
      if (hour >= 5 && hour < 7) return 'DAWN';
      if (hour >= 7 && hour < 11) return 'MORNING';
      if (hour >= 11 && hour < 16) return 'AFTERNOON';
      if (hour >= 16 && hour < 19) return 'EVENING';
      return 'NIGHT';
    };

    const updateTheme = () => {
      const hour = forcedHour >= 0 ? forcedHour : new Date().getHours();
      const period = getPeriod(hour);
      if (period !== currentPeriod) {
        setCurrentPeriod(period);
      }
    };

    updateTheme();
    const interval = setInterval(updateTheme, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [forcedHour, currentPeriod]);

  // Apply theme class to body globally
  useEffect(() => {
    const themeClass = `theme-${currentPeriod.toLowerCase()}`;
    const previousClasses = Array.from(document.body.classList).filter(c => c.startsWith('theme-'));

    previousClasses.forEach(c => {
      if (c !== themeClass) document.body.classList.remove(c);
    });

    if (!document.body.classList.contains(themeClass)) {
      document.body.classList.add(themeClass);
    }
  }, [currentPeriod]);

  const isNight = currentPeriod === 'NIGHT' || currentPeriod === 'EVENING';

  const handleThemeToggle = (night: boolean) => {
    setForcedHour(night ? 22 : 14);
  };

  // Sync currentPage with location
  useEffect(() => {
    const path = location.pathname;
    const pathMap: Record<string, PageType> = {
      '/': 'home',
      '/char-dham': 'char-dham',
      '/helicopters': 'helicopters',
      '/tours': 'tours',
      '/treks': 'treks',
      '/chalo-series': 'chalo-series',
      '/chalo-series-guide': 'chalo-series-guide',
      '/trek-guide': 'trek-guide',
      '/search': 'search',
      '/booking': 'booking',
      '/user-dashboard': 'user-dashboard',
      '/operator-dashboard': 'operator-dashboard',
      '/admin-dashboard': 'admin-dashboard',
      '/admin-login': 'admin-login',
      '/operator-register': 'operator-register',
      '/about-us': 'about-us',
      '/services': 'services',
      '/pricing': 'pricing',
      '/partner-with-us': 'partner-with-us',
      '/help-center': 'help-center',
      '/terms': 'terms',
      '/privacy': 'privacy',
      '/cancellation': 'cancellation',
      '/faqs': 'faqs',
    };
    let page = pathMap[path];
    let slug = null;

    if (path.startsWith('/treks/') && path.length > 7) {
      page = 'trek-guide';
      slug = path.split('/')[2];
      if (slug && slug !== trekSlug) setTrekSlug(slug);
    } else if (path.startsWith('/chalo-series/') && path.length > 14) {
      page = 'chalo-series-guide';
      slug = path.split('/')[2];
      if (slug && slug !== chaloSeriesSlug) setChaloSeriesSlug(slug);
    }

    if (page && page !== currentPage) {
      setCurrentPage(page);
    }
  }, [location.pathname]);

  const navigateTo = (page: PageType, options?: { slug?: string }) => {
    setCurrentPage(page);
    const pathMap: Partial<Record<PageType, string>> = {
      home: '/',
      'char-dham': '/char-dham',
      helicopters: '/helicopters',
      tours: '/tours',
      treks: '/treks',
      'chalo-series': '/chalo-series',
      'chalo-series-guide': '/chalo-series-guide',
      'trek-guide': '/trek-guide',
      search: '/search',
      booking: '/booking',
      'user-dashboard': '/user-dashboard',
      'operator-dashboard': '/operator-dashboard',
      'admin-dashboard': '/admin-dashboard',
      'admin-login': '/admin-login',
      'operator-register': '/operator-register',
      'about-us': '/about-us',
      services: '/services',
      pricing: '/pricing',
      'partner-with-us': '/partner-with-us',
      'help-center': '/help-center',
      terms: '/terms',
      privacy: '/privacy',
      cancellation: '/cancellation',
      faqs: '/faqs',
    };
    let path = pathMap[page];

    const slugToUse = options?.slug || (page === 'trek-guide' ? trekSlug : chaloSeriesSlug);

    if (page === 'trek-guide' && slugToUse) {
      path = `/treks/${slugToUse}`;
      if (slugToUse !== trekSlug) setTrekSlug(slugToUse);
    } else if (page === 'chalo-series-guide' && slugToUse) {
      path = `/chalo-series/${slugToUse}`;
      if (slugToUse !== chaloSeriesSlug) setChaloSeriesSlug(slugToUse);
    }

    if (path && location.pathname !== path) {
      navigate(path);
    }
  };

  // Scroll to top on every page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentPage]);

  // document.title logic moved to individual pages via react-helmet-async

  const isLoggedIn = !!firebaseUser;

  // ── Hash-based routing: allow #admin-login as a deep link ───────────────────
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin-login') navigateTo('admin-login');
    };
    const onOpenEnquiry = (e: any) => {
      setEnquiryPackage(e.detail || '');
      setIsEnquiryModalOpen(true);
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('mmw:open-enquiry', onOpenEnquiry);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('mmw:open-enquiry', onOpenEnquiry);
    };
  }, []);


  // Show a skeleton while Firebase determines auth state
  if (loading) {
    return <PageLoader />;
  }

  // After login the useEffect above navigates by role.
  const handleLogin = () => {
    setIsAuthModalOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigateTo('home');
  };

  const handleProfileClick = () => {
    // Admin users who have gone through the dedicated admin login get the dashboard,
    // all others get their role-appropriate dashboard.
    if (adminAuthenticated && profile?.role === 'admin') {
      navigateTo('admin-dashboard');
    } else if (profile?.role === 'operator') {
      navigateTo('operator-dashboard');
    } else {
      navigateTo('user-dashboard');
    }
  };

  const handleSearchClick = (params: SearchParams) => {
    setSearchParams(params);
    setCurrentPage('search');
  };

  const handleBookNowClick = (route?: SelectedRoute) => {
    if (!isLoggedIn) {
      setIsAuthModalOpen(true);
      return;
    }
    if (route) setSelectedRoute(route);
    setCurrentPage('booking');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <LandingPage
          onSearchClick={handleSearchClick}
          onBookNowClick={handleBookNowClick}
          onViewHelicopters={() => setCurrentPage('helicopters')}
          onNavigate={navigateTo}
          forcedHour={forcedHour}
          onThemeChange={setCurrentPeriod}
          currentPeriod={currentPeriod}
        />;

      case 'char-dham':
        return <CharDhamPage onBookNowClick={handleBookNowClick} onViewHelicopters={() => setCurrentPage('helicopters')} />;

      case 'helicopters':
        return <HelicoptersPage onBookNowClick={handleBookNowClick} onSearchClick={handleSearchClick} />;

      case 'tours':
        return <ToursPage onBookNowClick={handleBookNowClick} onNavigate={navigateTo} />;

      case 'treks':
        return (
          <TreksPage
            onViewDetails={(slug) => {
              setTrekSlug(slug);
              navigateTo('trek-guide', { slug });
            }}
          />
        );

      case 'trek-guide':
        return (
          <TrekGuidePage
            slug={trekSlug}
            onBack={() => navigateTo('treks')}
          />
        );

      case 'chalo-series':
        return (
          <ChaloSeriesPage
            onSelectDestination={(slug) => {
              setChaloSeriesSlug(slug);
              navigateTo('chalo-series-guide', { slug });
            }}
          />
        );

      case 'chalo-series-guide':
        return (
          <ChaloSeriesGuidePage
            slug={chaloSeriesSlug}
            onBack={() => navigateTo('chalo-series')}
          />
        );

      case 'search':
        return (
          <SearchResults
            searchParams={searchParams}
            onBookNowClick={handleBookNowClick}
            onBackClick={() => navigateTo('home')}
          />
        );

      case 'booking':
        return (
          <BookingPage
            selectedRoute={selectedRoute}
            onBackClick={() => navigateTo('search')}
            onBookingComplete={() => navigateTo('user-dashboard')}
          />
        );

      case 'user-dashboard':
        if (!isLoggedIn) return <Navigate to="/" replace />;
        return <UserDashboard onBackToHome={() => navigateTo('home')} onLogout={handleLogout} />;

      case 'operator-dashboard':
        // Strict role guard: only users with role === 'operator' may see this page
        if (!isLoggedIn || profile?.role !== 'operator') {
          return <Navigate to="/" replace />;
        }
        return <OperatorDashboard />;

      // ── Admin Login Page ─────────────────────────────────────────────────────
      case 'admin-login':
        return (
          <AdminLoginPage
            onSuccess={() => {
              window.location.hash = ''; // clear hash
              setCurrentPage('admin-dashboard');
            }}
            onBack={() => {
              window.location.hash = '';
              setCurrentPage('home');
            }}
          />
        );

      // ── Admin Dashboard (guarded) ────────────────────────────────────────────
      // Only accessible when the user has gone through adminLogin() successfully.
      // We read the session flag directly from sessionStorage rather than the
      // React state snapshot to avoid stale-closure issues on the first render
      // after login (React state batching can make adminAuthenticated appear false
      // for one render cycle even though the value was just set).
      case 'admin-dashboard': {
        const isAdminSession =
          adminAuthenticated || sessionStorage.getItem('mmw_admin_auth') === '1';
        if (!isAdminSession || profile?.role !== 'admin') {
          // Redirect unauthorized access to the dedicated admin login
          return (
            <AdminLoginPage
              onSuccess={() => setCurrentPage('admin-dashboard')}
              onBack={() => setCurrentPage('home')}
            />
          );
        }
        return <AdminDashboard />;
      }

      case 'operator-register':
        return (
          <OperatorRegister
            onSuccess={() => {
              // After operator registration the user is signed in with role === 'operator'.
              // The auto-navigation effect above will route them to operator-dashboard,
              // but we navigate explicitly as a guaranteed fallback.
              navigateTo(profile?.role === 'operator' ? 'operator-dashboard' : 'user-dashboard');
            }}
            onBackToLogin={() => setIsAuthModalOpen(true)}
          />
        );

      // ── New Static Pages ───────────────────────────────────────────────────
      case 'about-us':
        return <AboutUs />;
      case 'services':
        return <OurServices />;
      case 'pricing':
        return <Pricing />;
      case 'partner-with-us':
        return <PartnerWithUs />;
      case 'help-center':
        return <HelpCenter />;
      case 'terms':
        return <Terms />;
      case 'privacy':
        return <PrivacyPolicy />;
      case 'cancellation':
        return <CancellationPolicy />;
      case 'faqs':
        return <FAQs />;

      default:
        return <LandingPage onSearchClick={handleSearchClick} onBookNowClick={handleBookNowClick} />;
    }
  };

  const isFullScreen = FULL_SCREEN_PAGES.includes(currentPage);
  const showHeader = !isFullScreen && !['user-dashboard'].includes(currentPage);
  const showFooter = [
    'home', 'char-dham', 'helicopters', 'tours', 'treks', 'chalo-series', 'chalo-series-guide', 'trek-guide', 'search',
    'about-us', 'services', 'pricing', 'partner-with-us', 'help-center', 'terms', 'privacy', 'cancellation', 'faqs'
  ].includes(currentPage);


  return (
    <div className="min-h-screen flex flex-col">
      {!isFullScreen && <PromoBanner />}

      {showHeader && (
        <Header
          onSignInClick={() => setIsAuthModalOpen(true)}
          isLoggedIn={isLoggedIn}
          userName={profile?.name || firebaseUser?.displayName || undefined}
          onProfileClick={handleProfileClick}
          onNavigate={navigateTo as (page: NavPage) => void}
          currentPage={currentPage}
          isNight={isNight}
          onThemeToggle={handleThemeToggle}
        />
      )}

      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          {renderPage()}
        </Suspense>
      </main>

      {showFooter && <Footer onAdminClick={() => navigateTo('admin-login')} onNavigatePage={navigateTo as (page: string) => void} />}


      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLogin}
      />

      <EnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        selectedPackage={enquiryPackage}
      />
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <ConfigProvider>
            <ImageLightboxProvider>
              <AppInner />
            </ImageLightboxProvider>
          </ConfigProvider>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
}
