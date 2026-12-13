import { Users, Star, Shield, Award } from 'lucide-react';

const STATS = [
  { icon: Users, number: '50,000+', label: 'Travelers served' },
  { icon: Star, number: '4.8 / 5', label: 'Average rating' },
  { icon: Shield, number: '100%', label: 'Safe journeys' },
  { icon: Award, number: '24+', label: 'Verified operators' },
];

export function TrustSection() {
  return (
    <section className="bg-white border-y border-slate-100" aria-label="Key statistics">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center text-center">
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                <stat.icon className="h-5 w-5 text-slate-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 leading-none mb-1">{stat.number}</div>
              <div className="text-xs sm:text-sm text-slate-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
