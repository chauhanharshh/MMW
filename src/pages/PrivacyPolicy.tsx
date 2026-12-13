import React from 'react';
import { useConfig } from '../contexts/ConfigContext';

export default function PrivacyPolicy() {
    const { config } = useConfig();

    return (
        <div className="bg-white min-h-screen static-page-watermark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h1 className="text-4xl font-bold text-slate-900 mb-6">{String(config.privacyPolicyTitle || 'Privacy Policy')}</h1>
                <p className="text-lg text-slate-600 mb-12 italic">
                    {String(config.privacyPolicyHero || '')}
                </p>

                <div className="space-y-12">
                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Information We Collect</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>We collect information that you provide directly to us when you make a booking, create an account, or contact our support team. This includes:</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Name, email address, and phone number</li>
                                <li>Travel preferences and booking history</li>
                                <li>Identity documentation (required for pilgrim registrations)</li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">How We Use Your Data</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>The information we collect is used to facilitate your bookings, improve our services, and communicate important travel updates. We also use data for:</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Verifying identity for government permits</li>
                                <li>Sending booking confirmations and vouchers</li>
                                <li>Analyzing platform usage to improve user experience</li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Data Sharing</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>We share your data with service providers (helicopter operators, hotels) only as necessary to fulfill your bookings. We do not sell your personal information to third parties for marketing purposes.</p>
                            <p>We may disclose your information if required by law or to protect our rights or the safety of our users.</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Security Measures</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>We implement industry-standard security measures, including SSL encryption and secure firewalls, to protect your data from unauthorized access or disclosure.</p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
