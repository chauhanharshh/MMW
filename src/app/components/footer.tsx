import { Plane, Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from 'lucide-react';

interface FooterProps {
  onAdminClick?: () => void;
  onNavigatePage?: (page: string) => void;
}

export function Footer({ onAdminClick, onNavigatePage }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer 
      className="transition-colors duration-500" 
      style={{ 
        backgroundColor: 'var(--footer-bg)', 
        color: 'var(--footer-text)' 
      }} 
      role="contentinfo"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 bg-[#1e3a8a] rounded-md flex items-center justify-center">
                <Plane className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="text-sm font-semibold">MapsMyWay</span>
            </div>
            <p className="text-sm text-slate-400 mb-5 leading-relaxed">
              Your trusted partner for spiritual journeys. Book helicopter rides to Char Dham and beyond with ease and safety.
            </p>
            <div className="flex gap-2" aria-label="Social media links">
              {[
                { icon: Facebook, label: 'Facebook', href: '#' },
                { icon: Twitter, label: 'Twitter', href: '#' },
                { icon: Instagram, label: 'Instagram', href: 'https://www.instagram.com/promopartnersads?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==' },
                { icon: Linkedin, label: 'LinkedIn', href: '#' },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href !== '#' ? "_blank" : undefined}
                  rel={href !== '#' ? "noopener noreferrer" : undefined}
                  className="w-8 h-8 rounded-md bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                  aria-label={label}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <nav aria-label="Quick links">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {[
                { name: 'About Us', page: 'about-us' },
                { name: 'Our Services', page: 'services' },
                { name: 'Popular Routes', page: 'home' }, // Stays on home/scroll
                { name: 'Pricing', page: 'pricing' },
                { name: 'Partner With Us', page: 'partner-with-us' }
              ].map((item) => (
                <li key={item.name}>
                  <button
                    onClick={() => onNavigatePage?.(item.page)}
                    className="hover:text-white transition-colors focus-visible:outline-none focus-visible:underline text-left"
                  >
                    {item.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => onNavigatePage?.('chalo-series')}
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:underline text-left"
                >
                  Chalo Series
                </button>
              </li>
            </ul>
          </nav>

          {/* Support */}
          <nav aria-label="Support links">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Support</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {[
                { name: 'Help Center', page: 'help-center' },
                { name: 'Terms & Conditions', page: 'terms' },
                { name: 'Privacy Policy', page: 'privacy' },
                { name: 'Cancellation Policy', page: 'cancellation' },
                { name: 'FAQs', page: 'faqs' }
              ].map((item) => (
                <li key={item.name}>
                  <button
                    onClick={() => onNavigatePage?.(item.page)}
                    className="hover:text-white transition-colors focus-visible:outline-none focus-visible:underline text-left"
                  >
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Contact</h3>
            <address className="not-italic space-y-3 text-sm text-slate-400">
              <a href="mailto:support@mapsmyway.com" className="flex items-start gap-2.5 hover:text-white transition-colors">
                <Mail className="h-4 w-4 shrink-0 mt-0.5" />
                support@mapsmyway.com
              </a>
              <a href="tel:+918938053133" className="flex items-start gap-2.5 hover:text-white transition-colors">
                <Phone className="h-4 w-4 shrink-0 mt-0.5" />
                +91 8938053133
              </a>
              <a href="tel:+917023569502" className="flex items-start gap-2.5 hover:text-white transition-colors">
                <Phone className="h-4 w-4 shrink-0 mt-0.5" />
                +91 7023569502
              </a>
              <span className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                Haridwar, Uttarakhand, India<br />
                Aurangabad, Bihar, India
              </span>
            </address>
          </div>

          {/* Mobile App section — preserved in code, hidden visually per platform policy */}
          <div className="hidden" aria-hidden="true">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">Mobile App</h3>
            <p className="text-sm text-slate-400 mb-4">Download the MapsMyWay app for iOS and Android.</p>
            <div className="flex flex-col gap-2">
              <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">App Store</a>
              <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">Google Play</a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {year} MapsMyWay. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <span>
              Powered by{' '}
              <a
                href="https://www.instagram.com/promopartnersads?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white hover:underline transition"
              >
                Promompartners Pvt. Ltd.
              </a>{' '}
              • Developed by{' '}
              <a
                href="https://avaialable.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white hover:underline transition"
              >
                avaialable.com
              </a>
            </span>

            {onAdminClick && (
              <button
                onClick={onAdminClick}
                className="text-white/20 hover:text-white/50 transition-colors"
                aria-label="Administrator access"
              >
                Admin
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
