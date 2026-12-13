import React from 'react';
import { useConfig } from '../contexts/ConfigContext';

export default function OurServices() {
    const { config } = useConfig();

    return (
        <div className="bg-white min-h-screen static-page-watermark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h1 className="text-4xl font-bold text-slate-900 mb-6">{String(config.servicesTitle || 'Our Services')}</h1>
                <p className="text-lg text-slate-600 mb-12">
                    {String(config.servicesHero || '')}
                </p>

                <div className="space-y-16">
                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">{String(config.servicesHeliTitle || 'Helicopter Bookings')}</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>{String(config.servicesHeliDesc || '')}</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Same-day return shuttles</li>
                                <li>Private charter services</li>
                                <li>VIP darshan assistance</li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">{String(config.servicesToursTitle || 'Char Dham Tour Packages')}</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>{String(config.servicesToursDesc || '')}</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Customizable itineraries</li>
                                <li>Luxury and budget-friendly options</li>
                                <li>Dedicated regional guides</li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">{String(config.servicesTransportTitle || 'Premium Transport & Housing')}</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>{String(config.servicesTransportDesc || '')}</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div className="border border-slate-200 p-4 rounded-lg hover:shadow-md transition-shadow">
                                    <h3 className="font-bold text-[#1e3a8a]">Verified Cabs</h3>
                                    <p className="text-sm">Standardized pricing and professional drivers for long-distance mountain travel.</p>
                                </div>
                                <div className="border border-slate-200 p-4 rounded-lg hover:shadow-md transition-shadow">
                                    <h3 className="font-bold text-[#1e3a8a]">Partner Hotels</h3>
                                    <p className="text-sm">Hand-picked hotels in Haridwar and en-route to the Dham locations for maximum comfort.</p>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
