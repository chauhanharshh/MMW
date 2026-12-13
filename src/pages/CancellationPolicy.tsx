import React from 'react';
import { useConfig } from '../contexts/ConfigContext';

export default function CancellationPolicy() {
    const { config } = useConfig();

    return (
        <div className="bg-white min-h-screen static-page-watermark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h1 className="text-4xl font-bold text-slate-900 mb-6">{String(config.cancellationPolicyTitle || 'Cancellation Policy')}</h1>
                <p className="text-lg text-slate-600 mb-12">
                    {String(config.cancellationPolicyHero || '')}
                </p>

                <div className="space-y-12">
                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Helicopter Bookings</h2>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Time of Cancellation</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Refund Percentage</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200 text-sm text-slate-600">
                                    <tr>
                                        <td className="px-6 py-4 whitespace-nowrap">More than 7 days before travel</td>
                                        <td className="px-6 py-4 whitespace-nowrap font-bold text-green-600">90% Refund</td>
                                    </tr>
                                    <tr>
                                        <td className="px-6 py-4 whitespace-nowrap">3 to 7 days before travel</td>
                                        <td className="px-6 py-4 whitespace-nowrap font-bold text-yellow-600">50% Refund</td>
                                    </tr>
                                    <tr>
                                        <td className="px-6 py-4 whitespace-nowrap">Less than 48 hours before travel</td>
                                        <td className="px-6 py-4 whitespace-nowrap font-bold text-red-600">No Refund</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Weather-Related Cancellations</h2>
                        <div className="text-slate-600 max-w-none space-y-4 border-l-4 border-yellow-400 pl-4 py-2 bg-yellow-50/30">
                            <p><strong>Important:</strong> If a flight is cancelled due to bad weather or technical reasons by the operator:</p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Full refund (less processing fees) is usually applicable.</li>
                                <li>You may choose to reschedule for the next available slot at no extra cost.</li>
                                <li>Wait times for weather refunds may vary between 7 to 15 business days.</li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">How to Request a Cancellation</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>To cancel your booking, please log in to your dashboard and navigate to 'Manage Bookings'. Alternatively, you can send a cancellation request email to <strong>refunds@mapsmyway.com</strong> with your Booking ID in the subject line.</p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
