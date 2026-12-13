import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  { q: 'How do I book a helicopter ride?', a: 'Select your departure and destination helipads, choose a travel date, set passenger count, and click "Search Helicopters". Compare operators, pick your preferred option, and complete payment via our secure gateway.' },
  { q: 'What documents are required?', a: 'A valid government-issued photo ID (Aadhar, Passport, Voter ID, or Driving Licence) for each passenger. You will upload these during booking. Medical fitness is recommended for high-altitude travel.' },
  { q: 'What is the cancellation policy?', a: 'Free cancellation up to 48 hours before departure. 50% refund for cancellations 24–48 hours before departure. No refund within 24 hours. Weather-related cancellations receive a full refund or free rescheduling.' },
  { q: 'Is helicopter travel safe?', a: 'Yes. All partner operators are DGCA-certified with regular maintenance and safety audits. Our pilots hold thousands of flight hours and undergo periodic recurrency checks.' },
  { q: 'What is the weight limit?', a: 'Typically 75–80 kg per passenger, varying by operator and helicopter model. If you exceed this limit, you may need to book an additional seat. Please notify us in advance.' },
  { q: 'How much luggage can I carry?', a: 'Up to 5 kg per passenger, including hand luggage. Excess baggage may not be permitted due to weight restrictions. We recommend travelling light.' },
  { q: 'What happens in bad weather?', a: 'If conditions are unsafe, flights are cancelled or rescheduled. You receive a full refund or free reschedule. Our team will notify you promptly.' },
  { q: 'How early should I arrive?', a: 'Arrive at the helipad at least 45–60 minutes before departure for check-in, document verification, safety briefing, and boarding.' },
];

// ── FAQ Schema (JSON-LD) ──────────────────────────────────────────────────────
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
};

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-14 sm:py-20 bg-white" aria-labelledby="faq-heading">
      {/* Structured data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#1e3a8a] mb-2">FAQ</p>
          <h2 id="faq-heading" className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-500 text-sm sm:text-base">
            Everything you need to know about booking helicopter rides with MapsMyWay.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
          {FAQS.map((faq, i) => (
            <div key={i}>
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-[#1e3a8a]/30"
                aria-expanded={openIndex === i}
                aria-controls={`faq-answer-${i}`}
                id={`faq-q-${i}`}
              >
                <span className="text-sm font-medium text-slate-900">{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${openIndex === i ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              <div
                id={`faq-answer-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                className={`overflow-hidden transition-all duration-200 ${openIndex === i ? 'max-h-80' : 'max-h-0'}`}
              >
                <p className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-slate-500 mt-8">
          Still have questions?{' '}
          <a href="mailto:support@mapsmyway.com" className="text-[#1e3a8a] font-medium hover:underline">
            Contact our support team
          </a>
        </p>
      </div>
    </section>
  );
}
