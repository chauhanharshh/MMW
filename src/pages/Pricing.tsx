import React, { useState, useEffect } from 'react';
import { useConfig } from '../contexts/ConfigContext';
import { api, type PricingCard, type HelicopterRoute } from '../lib/api';
import { Loader2 } from 'lucide-react';

export default function Pricing() {
    const { config } = useConfig();
    const [cards, setCards] = useState<PricingCard[]>([]);
    const [heliRoutes, setHeliRoutes] = useState<HelicopterRoute[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.getPricingDataPublic();
                setCards(res.data.cards);
                setHeliRoutes(res.data.helicopterRoutes);
            } catch (err) {
                console.error('Failed to load pricing data:', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const tourCards = cards.filter(c => c.category === 'tour');
    const trekCards = cards.filter(c => c.category === 'trek');

    return (
        <div className="bg-white min-h-screen static-page-watermark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                {/* Disclaimer */}
                <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-10 rounded-r-lg shadow-sm animate-in fade-in slide-in-from-top-4 duration-700">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-amber-800 font-semibold italic">
                                *Prices and itineraries may vary depending on weather conditions, government policies, forest department regulations, or other related factors. Please contact us for the most updated information.*
                            </p>
                        </div>
                    </div>
                </div>

                <h1 className="text-4xl font-bold text-slate-900 mb-6">{String(config.pricingTitle || 'Pricing')}</h1>
                <p className="text-lg text-slate-600 mb-12">
                    {String(config.pricingHero || '')}
                </p>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="h-10 w-10 text-[#1e3a8a] animate-spin mb-4" />
                        <p className="text-slate-500 font-medium">Loading pricing details...</p>
                    </div>
                ) : (
                    <div className="space-y-16">
                        {/* Helicopter Section */}
                        {heliRoutes.length > 0 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <h2 className="text-2xl font-semibold text-slate-900 mb-4">Helicopter Services</h2>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 border border-slate-100 rounded-xl">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Route</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Estimated Price</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-200">
                                            {heliRoutes.map((hr) => (
                                                <tr key={hr._id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">{hr.route}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{hr.type}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        <div className="flex flex-col">
                                                            <span className="text-[#1e3a8a] font-bold">{hr.price}</span>
                                                            {hr.originalPrice && (
                                                                <span className="text-[10px] text-slate-400 line-through">{hr.originalPrice}</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <p className="mt-4 text-xs text-slate-500 italic">* Prices are subject to government-approved rates and seasonal demand.</p>
                                </div>
                            </section>
                        )}

                        {/* Tour Packages Section */}
                        {tourCards.length > 0 && (
                            <section className="animate-in fade-in slide-in-from-bottom-6 duration-700">
                                <h2 className="text-2xl font-semibold text-slate-900 mb-6">Tour Packages</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {tourCards.map((card) => (
                                        <PricingCardItem key={card._id} card={card} categoryLabel="Tour Package" />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Trekking Expeditions Section */}
                        {trekCards.length > 0 && (
                            <section className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                                <h2 className="text-2xl font-semibold text-slate-900 mb-6">Trekking Expeditions</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {trekCards.map((card) => (
                                        <PricingCardItem key={card._id} card={card} categoryLabel="Trek Package" />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Taxes Section */}
                        <section className="bg-slate-50 p-8 rounded-2xl border border-slate-100">
                            <h2 className="text-2xl font-semibold text-slate-900 mb-4">Booking Fees & Taxes</h2>
                            <div className="text-slate-600 space-y-4 max-w-3xl">
                                <p>Our goal is to be as transparent as possible. All prices shown include standard booking fees. GST (Goods & Services Tax) will be applied at the checkout stage as per government norms (currently 18% for services).</p>
                                <p className="text-sm font-medium text-slate-500 italic">Please note that trekking and helicopter prices are subject to weather conditions and forest department guidelines.</p>
                            </div>
                        </section>
                    </div>
                )}
            </div>
        </div>
    );
}

function PricingCardItem({ card, categoryLabel }: { card: PricingCard; categoryLabel: string }) {
    return (
        <div className={`relative border p-8 rounded-2xl text-center flex flex-col h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${card.isBestSeller ? 'border-2 border-[#1e3a8a] ring-4 ring-blue-50' : 'border-slate-200 hover:border-[#1e3a8a]'}`}>
            
            {card.isBestSeller && (
                <span className="absolute top-0 right-0 bg-[#1e3a8a] text-white text-[10px] px-3 py-1.5 rounded-bl-xl font-bold tracking-wider shadow-sm uppercase">
                    Best Seller
                </span>
            )}

            {card.discountText && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600 text-white text-[10px] px-4 py-1 rounded-full font-bold shadow-md uppercase tracking-wide">
                    {card.discountText}
                </span>
            )}

            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold mb-2">{categoryLabel}</p>
            <h3 className="font-extrabold text-xl mb-4 text-slate-900">{card.title}</h3>

            <div className="mb-6">
                <div className="flex flex-col items-center">
                    {card.originalPrice && (
                        <span className="text-sm text-slate-400 line-through font-medium mb-1">{card.originalPrice}</span>
                    )}
                    <p className="text-4xl font-black text-[#1e3a8a] tracking-tight">
                        {card.price}
                        <span className="text-sm font-medium text-slate-500 ml-1">
                            {card.priceUnit || '/person'}
                        </span>
                    </p>
                </div>
                {card.duration && (
                    <p className="text-sm text-slate-500 font-medium mt-1">{card.duration}</p>
                )}
            </div>

            <ul className="text-sm text-slate-600 space-y-3 mb-8 text-left flex-grow">
                {card.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                        <span className="text-[#1e3a8a] mt-0.5">•</span>
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>

            <button
                onClick={() => window.dispatchEvent(new CustomEvent('mmw:open-enquiry', { detail: card.title }))}
                className="w-full py-3.5 bg-[#1e3a8a] text-white text-sm font-bold rounded-xl hover:bg-blue-900 transition-all shadow-md active:scale-95"
            >
                Enquire Now
            </button>
        </div>
    );
}
