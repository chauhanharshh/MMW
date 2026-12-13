import { Shield, Clock, Headphones, Award, CreditCard, MapPinned } from 'lucide-react';

const FEATURES = [
  { icon: Shield, title: 'Safe & Certified', desc: 'All operators are DGCA-certified with rigorous safety checks.' },
  { icon: Clock, title: 'Instant Booking', desc: 'Book your helicopter in under 60 seconds — no paperwork.' },
  { icon: Headphones, title: '24/7 Support', desc: 'Dedicated customer support available round the clock.' },
  { icon: Award, title: 'Best Price Guarantee', desc: 'We match any lower price found for the same route & date.' },
  { icon: CreditCard, title: 'Secure Payments', desc: 'Razorpay-powered payments with full encryption.' },
  { icon: MapPinned, title: 'All Sacred Routes', desc: 'Connect to every major Char Dham pilgrimage site.' },
];

export function FeaturesSection() {
  return (
    <section 
      className="py-14 sm:py-20 transition-colors duration-500" 
      style={{ backgroundColor: 'var(--section-bg)' }}
      aria-labelledby="features-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--accent-bg)' }}>Why Us</p>
          <h2 id="features-heading" className="text-2xl sm:text-3xl font-bold mb-3">
            Built for travellers who care
          </h2>
          <p className="opacity-70 max-w-xl mx-auto text-sm sm:text-base">
            Premium helicopter booking with trusted service and unmatched convenience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {FEATURES.map((feat) => (
            <div
              key={feat.title}
              className="border rounded-xl p-5 hover:shadow-sm transition-all duration-200"
              style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: 'rgba(var(--primary), 0.1)' }}>
                <feat.icon className="h-4.5 w-4.5 h-[18px] w-[18px] opacity-60" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold mb-1">{feat.title}</h3>
              <p className="text-xs sm:text-sm opacity-70 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
