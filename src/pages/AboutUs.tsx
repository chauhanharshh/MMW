import React from 'react';

export default function AboutUs() {
    return (
        <div className="bg-white min-h-screen static-page-watermark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h1 className="text-4xl font-bold text-slate-900 mb-6">About Us</h1>
                <p className="text-lg text-slate-600 mb-12">
                    MapsMyWay is your premier partner for spiritual and leisure travel across India, specializing in seamless helicopter services and curated tour packages.
                </p>

                <div className="space-y-16">
                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Our Mission</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>We believe that spiritual journeys should be accessible, safe, and comfortable for everyone. Our mission is to remove the logistical barriers to pilgrimage, allowing you to focus on your spiritual connection.</p>
                            <p>By leveraging technology and local expertise, we provide reliable bookings and transparent services that pilgrims can trust.</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Our Story</h2>
                        <div className="text-slate-600 max-w-none space-y-4">
                            <p>Founded by experts in the travel and hospitality industry, MapsMyWay started with a simple observation: Booking helicopter services for Char Dham was often confusing and unreliable.</p>
                            <p>Today, we have expanded our reach to offer complete travel solutions, including luxury stays in Haridwar, premium cab services, and guided spiritual tours.</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-slate-900 mb-4">Why Choose Us?</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="p-6 bg-slate-50 rounded-xl">
                                <h3 className="font-bold text-[#1e3a8a] mb-2">Verified Operators</h3>
                                <p className="text-sm">We only partner with DGCA-certified helicopter operators with impeccable safety records.</p>
                            </div>
                            <div className="p-6 bg-slate-50 rounded-xl">
                                <h3 className="font-bold text-[#1e3a8a] mb-2">24/7 Support</h3>
                                <p className="text-sm">Our dedicated support team is available around the clock to assist you during your journey.</p>
                            </div>
                            <div className="p-6 bg-slate-50 rounded-xl">
                                <h3 className="font-bold text-[#1e3a8a] mb-2">Transparent Pricing</h3>
                                <p className="text-sm">No hidden costs. What you see is what you pay, with clear cancellation and refund policies.</p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
