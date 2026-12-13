import type { MouseEvent } from 'react';

const PAGE_PATHS: Record<string, string> = {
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

/** Resolve a page identifier to its canonical URL path for SEO-friendly <a> links. */
export function getPagePath(page: string): string {
  return PAGE_PATHS[page] ?? '/';
}

/** Intercept normal left-clicks for SPA navigation while preserving middle/modifier-clicks. */
export function handleSpaLinkClick(e: MouseEvent<HTMLAnchorElement>, onNavigate: () => void): void {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  onNavigate();
}
