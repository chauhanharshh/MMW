import { Check, ArrowRight } from 'lucide-react';

const CHECKLIST = [
  'Book in under 60 seconds',
  'Exclusive app-only discounts',
  'Real-time booking confirmations',
];

const STATS = [
  { value: '50K+', label: 'Bookings' },
  { value: '4.8★', label: 'App rating' },
  { value: '24/7', label: 'Support' },
  { value: '100%', label: 'Secure' },
];

export function CTASection() {
  return (
    <section className="py-14 sm:py-20 bg-[#1e3a8a]" aria-labelledby="cta-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-center">
          {/* Left */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-300 mb-3">Mobile App</p>
            <h2 id="cta-heading" className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
              Book on the go with MapsMyWay app
            </h2>
            <p className="text-slate-300 text-sm sm:text-base mb-6">
              Get exclusive app-only deals, instant booking confirmations, and 24/7 customer support at your fingertips.
            </p>

            <ul className="space-y-2.5 mb-8">
              {CHECKLIST.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <span className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                    <Check className="h-3 w-3 text-white" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-3">
              <button className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-[#1e3a8a] text-sm font-semibold rounded-md hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40">
                📱 App Store
                <ArrowRight className="h-4 w-4" />
              </button>
              <button className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white/10 text-white text-sm font-semibold rounded-md hover:bg-white/20 border border-white/20 transition-colors">
                📱 Google Play
              </button>
            </div>
          </div>

          {/* Right — stats grid */}
          <div className="grid grid-cols-2 gap-4">
            {STATS.map((s) => (
              <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-5 text-center">
                <div className="text-3xl font-bold text-white mb-1">{s.value}</div>
                <div className="text-xs text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
