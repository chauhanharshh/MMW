import { memo } from 'react';
import { ArrowRight, Mountain } from 'lucide-react';
import { TREKS } from '../../lib/treks-data';
import { TrekCard } from './ui/trek-card';

interface TreksSectionProps {
  onNavigate?: (page: string) => void;
}

export const TreksSection = memo(({ onNavigate }: TreksSectionProps) => {
  // Show first 3 treks for the homepage preview
  const featuredTreks = TREKS.slice(0, 3);

  const handleViewDetails = (slug: string) => {
    const trek = TREKS.find(t => t.slug === slug);
    window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: trek?.name || 'Trek' }));
  };

  return (
    <section 
      className="py-16 sm:py-24 transition-colors duration-500"
      style={{ backgroundColor: 'var(--section-bg)' }}
      aria-labelledby="treks-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent-bg)' }}>
            Adventure Calls
          </p>
          <h2 
            id="treks-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 leading-tight"
          >
            Conquer the Peaks
          </h2>
          <p className="opacity-60 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            From lush valleys to glacial lakes, experience the Himalayas like never before with our expert-led trekking expeditions.
          </p>
        </div>

        {/* Trek Cards Grid */}
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Featured treks">
            {featuredTreks.map((trek) => (
              <TrekCard 
                key={trek.slug} 
                trek={trek} 
                onViewDetails={handleViewDetails}
                variant="vertical"
              />
            ))}
          </div>

          {/* View All CTA */}
          <div className="mt-12 text-center">
            <button
              onClick={() => onNavigate?.('treks')}
              className="inline-flex items-center gap-2 px-8 py-3.5 border-2 font-semibold rounded-lg transition-all hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{ 
                borderColor: 'var(--accent-bg)',
                color: 'var(--accent-bg)'
              }}
              aria-label="View all trekking expeditions"
            >
              <Mountain className="h-4 w-4" aria-hidden="true" />
              View All Treks
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
});

TreksSection.displayName = 'TreksSection';
