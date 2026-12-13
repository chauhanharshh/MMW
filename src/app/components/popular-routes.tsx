import { MapPin, Clock, ArrowRight } from 'lucide-react';
import { getLocationName } from '../../lib/locations';

interface PopularRoutesProps {
  onBookNowClick?: () => void;
}

const ROUTES = [
  { id: 1, name: 'Kedarnath Yatra', from: 'DEHRA', to: 'KEDAR', duration: '45 min', price: 12500, discount: 10, popular: true, img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=70' },
  { id: 2, name: 'Badrinath Darshan', from: 'DEHRA', to: 'BADRI', duration: '50 min', price: 15000, discount: 0, popular: true, img: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=600&q=70' },
  { id: 3, name: 'Gangotri Express', from: 'GUPTKASHI', to: 'HARSIL', duration: '45 min', price: 13500, discount: 15, popular: false, img: 'https://images.unsplash.com/photo-1580717304409-ee6c1deb3b28?auto=format&fit=crop&w=600&q=70' },
  { id: 4, name: 'Quick Kedarnath', from: 'PHATA', to: 'KEDAR', duration: '20 min', price: 8500, discount: 5, popular: true, img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=70' },
];

export function PopularRoutes({ onBookNowClick: _onBookNowClick }: PopularRoutesProps) {
  return (
    <section className="py-14 sm:py-20 transition-colors duration-500" style={{ backgroundColor: 'var(--background)' }} aria-labelledby="routes-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--accent-bg)' }}>Routes</p>
          <h2 id="routes-heading" className="text-2xl sm:text-3xl font-bold mb-3">
            Popular Helicopter Routes
          </h2>
          <p className="opacity-60 max-w-xl mx-auto text-sm sm:text-base">
            Explore our most sought-after routes to sacred destinations across the Himalayas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {ROUTES.map((route) => {
            const finalPrice = route.discount > 0
              ? Math.round(route.price * (1 - route.discount / 100))
              : route.price;

            return (
              <article key={route.id} className="group border rounded-xl overflow-hidden hover:shadow-md transition-all duration-300" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}>
                {/* Image */}
                <div className="relative h-44 overflow-hidden bg-slate-500/5">
                  <img
                    src={route.img}
                    alt={`${route.name} — helicopter route from ${getLocationName(route.from)} to ${getLocationName(route.to)}`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                  />
                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    {route.popular && (
                      <span className="text-[10px] font-semibold text-white px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--accent-bg)' }}>
                        Popular
                      </span>
                    )}
                    {route.discount > 0 && (
                      <span className="text-[10px] font-semibold bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                        {route.discount}% OFF
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="text-sm font-semibold mb-2">{route.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs opacity-60 mb-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {getLocationName(route.from)} → {getLocationName(route.to)}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs opacity-60 mb-4">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    {route.duration} flight
                  </div>

                  <div className="flex items-end justify-between pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                    <div>
                      <div className="text-[10px] opacity-40 mb-0.5">Starting from</div>
                      <div className="text-lg font-bold">₹{finalPrice.toLocaleString('en-IN')}</div>
                      {route.discount > 0 && (
                        <div className="text-[10px] opacity-40 line-through">₹{route.price.toLocaleString('en-IN')}</div>
                      )}
                    </div>
                    <button
                      onClick={() => window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: route.name }))}
                      className="inline-flex items-center gap-1 text-xs font-medium transition-colors"
                      style={{ color: 'var(--accent-bg)' }}
                      aria-label={`Enquire about ${route.name}`}
                    >
                      Enquire Now <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: 'Helicopter Yatra' }))}
            className="inline-flex items-center gap-2 text-sm font-medium border px-5 py-2 rounded-md transition-colors"
            style={{ color: 'var(--accent-bg)', borderColor: 'var(--accent-bg)' }}
            aria-label="Enquire about all helicopter routes"
          >
            Enquire Now <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}