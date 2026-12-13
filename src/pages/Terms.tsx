import React from 'react';
import { useConfig } from '../contexts/ConfigContext';

export default function Terms() {
    const { config } = useConfig();

    return (
        <div className="bg-white min-h-screen static-page-watermark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h1 className="text-4xl font-bold text-slate-900 mb-6">{String(config.termsTitle || 'Terms & Conditions')}</h1>
                <p className="text-lg text-slate-600 mb-12 italic">
                    Last updated: {String(config.termsLastUpdated || 'February 25, 2026')}
                </p>

                <div className="space-y-12">
                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">1. Acceptance of Terms</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>By accessing and using {String(config.platformName || 'MapsMyWay')}, you agree to comply with and be bound by these Terms and Conditions. If you do not agree to these terms, please refrain from using our services.</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">2. Booking Policy</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>All bookings made through {String(config.platformName || 'MapsMyWay')} are subject to availability. A booking is considered confirmed only when the full payment has been received and you have received a confirmation voucher.</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Passengers must carry a valid identity proof during travel.</li>
                                <li>Weight limits specified by helicopter operators must be strictly followed.</li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">3. Weather and Technical Delays</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>Helicopter flights in Himalayan regions are highly dependent on weather conditions. {String(config.platformName || 'MapsMyWay')} and its partners are not liable for delays or cancellations caused by weather or technical issues.</p>
                            <p>In case of cancellation by the operator due to weather, a refund will be processed as per the operator's specific refund policy, less any administrative charges.</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">4. Liability Limitation</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>{String(config.platformName || 'MapsMyWay')} acts as a booking facilitator between the traveler and service providers (helicopter operators, hotels, cabs). We are not responsible for any injury, loss, or damage occurring during the actual service provision.</p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
