import React from 'react';
import { useConfig } from '../contexts/ConfigContext';

export default function PartnerWithUs() {
    const { config } = useConfig();

    return (
        <div className="bg-white min-h-screen static-page-watermark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h1 className="text-4xl font-bold text-slate-900 mb-6">{String(config.partnerWithUsTitle || 'Partner With Us')}</h1>
                <p className="text-lg text-slate-600 mb-12">
                    {String(config.partnerWithUsHero || '')}
                </p>

                <div className="space-y-16">
                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">For Helicopter Operators</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>Maximize your fleet utilization by listing your services on {String(config.platformName || 'MapsMyWay')}. Our platform connects you with verified pilgrims looking for safe and reliable air travel.</p>
                            <div className="bg-slate-50 p-6 rounded-xl">
                                <h3 className="font-bold text-[#1e3a8a] mb-2">Operator Benefits</h3>
                                <ul className="list-disc pl-5 space-y-1 text-sm">
                                    <li>Real-time booking management</li>
                                    <li>In-depth passenger analytics</li>
                                    <li>Direct payment settlements</li>
                                    <li>Dedicated technical support</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">For Hotels and Travel Agents</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>Expand your reach and offer your guests premium add-on services like helicopter shuttles and guided spiritual workshops.</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Affiliate commission programs</li>
                                <li>Exclusive hotel tie-up opportunities</li>
                                <li>Custom API integrations for large agencies</li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Contact Our Partnership Team</h2>
                        <div className="p-8 border border-slate-200 rounded-2xl shadow-sm">
                            <p className="text-slate-600 mb-6">Interested in working with us? Send us your details and our team will get back to you within 48 hours.</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">Email</h3>
                                    <p className="text-[#1e3a8a] font-medium">partners@{String(config.platformName || 'mapsmyway').toLowerCase().replace(/\s/g, '')}.com</p>
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">WhatsApp</h3>
                                    <p className="text-[#1e3a8a] font-medium">+91 89380 53133</p>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
