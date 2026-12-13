import React from 'react';
import { useConfig } from '../contexts/ConfigContext';

export default function HelpCenter() {
    const { config } = useConfig();

    return (
        <div className="bg-white min-h-screen static-page-watermark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h1 className="text-4xl font-bold text-slate-900 mb-6">{String(config.helpCenterTitle || 'Help Center')}</h1>
                <p className="text-lg text-slate-600 mb-12">
                    {String(config.helpCenterHero || '')}
                </p>

                <div className="space-y-16">
                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-6">Frequent Assistance Topics</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                                <h3 className="font-bold text-[#1e3a8a] mb-2 uppercase text-xs tracking-widest">Booking</h3>
                                <h4 className="text-lg font-semibold text-slate-900 mb-2">How do I book a helicopter?</h4>
                                <p className="text-sm text-slate-600">Step-by-step guide to searching, selecting, and confirming your flight tickets.</p>
                            </div>
                            <div className="p-6 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                                <h3 className="font-bold text-[#1e3a8a] mb-2 uppercase text-xs tracking-widest">Payments</h3>
                                <h4 className="text-lg font-semibold text-slate-900 mb-2">Payment Methods & Security</h4>
                                <p className="text-sm text-slate-600">Information on accepted cards, UPI, and bank transfers, plus our safety protocols.</p>
                            </div>
                            <div className="p-6 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                                <h3 className="font-bold text-[#1e3a8a] mb-2 uppercase text-xs tracking-widest">Refunds</h3>
                                <h4 className="text-lg font-semibold text-slate-900 mb-2">Cancellation & Refund Status</h4>
                                <p className="text-sm text-slate-600">Track your refund or learn about our policy for weather-related cancellations.</p>
                            </div>
                            <div className="p-6 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                                <h3 className="font-bold text-[#1e3a8a] mb-2 uppercase text-xs tracking-widest">Travel</h3>
                                <h4 className="text-lg font-semibold text-slate-900 mb-2">Pilgrim Guidelines</h4>
                                <p className="text-sm text-slate-600">Mandatory documents, health requirements, and packing lists for the Himalayas.</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Can't find what you're looking for?</h2>
                        <div className="bg-[#1e3a8a] text-white p-8 rounded-2xl">
                            <p className="text-blue-100 mb-6">Our support team is available 24/7 via WhatsApp and Email to assist with urgent travel queries.</p>
                            <div className="flex flex-wrap gap-4">
                                <span className="px-4 py-2 bg-white/10 rounded-lg text-sm">WhatsApp: +91 89380 53133</span>
                                <span className="px-4 py-2 bg-white/10 rounded-lg text-sm">Email: {String(config.supportEmail || 'support@mapsmyway.com')}</span>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Official Documentation</h2>
                        <div className="text-slate-600 space-y-4 text-sm">
                            <p>For more specific details on our operational rules, please refer to our <a href="/terms" className="text-[#1e3a8a] underline">Terms of Service</a> and <a href="/privacy" className="text-[#1e3a8a] underline">Privacy Policy</a>.</p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
