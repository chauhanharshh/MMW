import React from 'react';
import { useConfig } from '../contexts/ConfigContext';

export default function FAQs() {
    const { config } = useConfig();

    return (
        <div className="bg-white min-h-screen static-page-watermark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h1 className="text-4xl font-bold text-slate-900 mb-6">{String(config.faqTitle || 'Frequently Asked Questions')}</h1>
                <p className="text-lg text-slate-600 mb-12">
                    {String(config.faqHero || '')}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <section>
                        <h2 className="text-xl font-bold text-[#1e3a8a] mb-4">Helicopter Travel</h2>
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">What is the baggage limit for helicopters?</h3>
                                <p className="text-sm text-slate-600">Most shuttle services allow only 5kg of luggage per person. We recommend carrying only essential items in a soft-shell bag.</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">Is there an age limit for children?</h3>
                                <p className="text-sm text-slate-600">Children above 2 years old require a full seat/ticket. Infants below 2 years usually travel for free if seated on a lap, plus a small insurance fee.</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-[#1e3a8a] mb-4">Registration & Health</h2>
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">Is biometric registration mandatory?</h3>
                                <p className="text-sm text-slate-600">Yes, Uttarakhand government registration is mandatory for all pilgrims. We provide assistance with this registration as part of our tour packages.</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">What medical precautions should I take?</h3>
                                <p className="text-sm text-slate-600">The shrines are at high altitudes (above 10,000ft). We recommend a medical checkup and acclimatization in Haridwar or Rishikesh before ascending.</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-[#1e3a8a] mb-4">Payments & Bookings</h2>
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">Can I book tickets at the helipad?</h3>
                                <p className="text-sm text-slate-600">On-the-spot tickets are rare and highly unreliable. We strongly recommend booking at least 15-30 days in advance via our platform.</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900 mb-2">What happens if my flight is delayed?</h3>
                                <p className="text-sm text-slate-600">Delays are common due to mountain winds. Operators prioritize flights based on the original slot order once the weather clears.</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                            <h2 className="text-xl font-bold text-slate-900 mb-4">Still have questions?</h2>
                            <p className="text-sm text-slate-600 mb-4">Our community and support teams are here to help you prepare for a safe and successful yatra.</p>
                            <button className="w-full py-3 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#1e3a8a]/90 transition-colors">
                                Contact Support
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
