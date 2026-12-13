import { Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Rajesh Kumar',
    location: 'Delhi',
    rating: 5,
    text: 'Outstanding service! The helicopter ride to Kedarnath was smooth and the staff was very professional. Highly recommend MapsMyWay for anyone planning a Char Dham yatra.',
    avatar: 'RK',
  },
  {
    id: 2,
    name: 'Priya Sharma',
    location: 'Mumbai',
    rating: 5,
    text: 'Booking was seamless from end to end. The pilots were experienced and we felt completely safe throughout. Best decision for our spiritual journey!',
    avatar: 'PS',
  },
  {
    id: 3,
    name: 'Amit Patel',
    location: 'Ahmedabad',
    rating: 5,
    text: 'Excellent experience. The helicopter service saved us so much time and the views were breathtaking. Worth every rupee!',
    avatar: 'AP',
  },
  {
    id: 4,
    name: 'Sneha Reddy',
    location: 'Bangalore',
    rating: 4,
    text: 'Very good service with professional crew. The booking process was simple and customer support was helpful. Would definitely use again.',
    avatar: 'SR',
  },
];

export function Testimonials() {
  return (
    <section 
      className="py-14 sm:py-20 transition-colors duration-500" 
      style={{ backgroundColor: 'var(--section-bg)' }}
      aria-labelledby="testimonials-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--accent-bg)' }}>Reviews</p>
          <h2 id="testimonials-heading" className="text-2xl sm:text-3xl font-bold mb-3">
            What our travellers say
          </h2>
          <p className="opacity-70 text-sm sm:text-base">Real experiences from thousands of satisfied customers.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.id}
              className="border rounded-xl p-5 hover:shadow-sm transition-all duration-200"
              style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}
              aria-label={`Review by ${t.name}`}
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-3" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${i < t.rating ? 'fill-amber-400 text-amber-400' : 'opacity-20'}`}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <p className="text-sm opacity-80 leading-relaxed mb-5">"{t.text}"</p>

              <div className="flex items-center gap-3 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                  style={{ backgroundColor: 'var(--accent-bg)' }}
                >
                  {t.avatar}
                </div>
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs opacity-50">{t.location}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
