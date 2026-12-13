import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiClient } from '../lib/api';

// ─── Types ─────────────────────────────────────────────────────────────────────

export type ConfigMap = Record<string, string | string[] | boolean | number | null>;

interface ConfigContextValue {
    config: ConfigMap;
    loading: boolean;
    refresh: () => Promise<void>;
}

// ─── Feature Visibility Flags ───────────────────────────────────────────────
// Set to `true` to restore helicopter UI. All code, routes & backend remain intact.
export const SHOW_HELICOPTERS = false;

// ─── Default values (used as fallbacks when config not yet loaded) ─────────────

export const CONFIG_DEFAULTS: ConfigMap = {
    platformName: 'MapsMyWay',
    supportEmail: 'support@mapsmyway.com',
    themeColor: '#1e3a8a',
    secondaryColor: '#2563eb',
    buttonColor: '#1e3a8a',
    darkMode: false,
    logoUrl: '',
    faviconUrl: '',
    // Content
    heroTitle: 'Book Helicopter Rides Across the Himalayas',
    heroSubtitle: 'Fast, safe, and scenic aerial transport for Kedarnath, Badrinath & more.',
    heroCtaText: 'Search Available Flights',
    featuresTitle: 'Why Fly With Us',
    featuresSubtitle: 'Everything you need for a seamless helicopter journey.',
    footerTagline: 'The smarter way to travel the Himalayas.',
    homepageBannerText: 'Exclusive routes available — Book now & save up to 15%!',
    // SEO
    seoTitle: 'MapsMyWay – Helicopter Booking Platform',
    seoDescription: 'Book helicopter rides across Kedarnath, Badrinath, Hemkund Sahib and more. Fast, safe, and reliable aerial transport.',
    ogTitle: 'MapsMyWay – Helicopter Booking',
    ogDescription: 'Premium helicopter booking platform for the Himalayas.',
    ogImage: '',
    twitterCardType: 'summary_large_image',
    canonicalUrl: 'https://mapsmyway.com',
    robotsIndexing: true,
    // Media
    heroBgImage: '',
    bannerImage: '',

    // ─── Char Dham Section ────────────────────────────────────────────────
    charDhamSectionTitle: 'Discover the Char Dham Yatra',
    charDhamSectionSubtitle: 'Four sacred shrines nestled in the Garhwal Himalayas — a journey of faith, devotion, and spiritual renewal.',
    charDhamYamunotriTitle: 'Yamunotri',
    charDhamYamunotriDesc: 'Yamunotri is the sacred source of River Yamuna and the first destination of the Char Dham Yatra. Nestled in the Garhwal Himalayas, it symbolizes purification and devotion. Pilgrims visit the Yamunotri Temple to seek blessings and spiritual renewal.',
    charDhamYamunotriImg: '/images/chardham/y.webp',
    charDhamGangotriTitle: 'Gangotri',
    charDhamGangotriDesc: 'Gangotri marks the origin of River Ganga and represents purity and divine grace. Located at high altitude, it is a place of deep meditation and reverence. The Gangotri Temple attracts thousands of devotees every year.',
    charDhamGangotriImg: '/images/chardham/g1.webp',
    charDhamKedarnathTitle: 'Kedarnath',
    charDhamKedarnathDesc: 'Kedarnath is one of the twelve Jyotirlingas of Lord Shiva and the most revered shrine in Uttarakhand. Surrounded by snow-clad mountains, it embodies faith, resilience, and devotion.',
    charDhamKedarnathImg: '/images/chardham/k1.webp',
    charDhamBadrinathTitle: 'Badrinath',
    charDhamBadrinathDesc: 'Badrinath is dedicated to Lord Vishnu and is a major pilgrimage site for Vaishnavites. Situated on the banks of the Alaknanda River, it symbolizes salvation and spiritual enlightenment.',
    charDhamBadrinathImg: '/images/chardham/b1.webp',

    // ─── Helicopter Services Section ──────────────────────────────────────
    heliSectionTitle: 'Our Helicopter Services',
    heliSectionSubtitle: 'Premium aerial transport — safe, fast, and designed for pilgrims.',
    heliService1Title: 'Fast & Time-Saving Travel',
    heliService1Desc: 'Complete the Char Dham Yatra in a fraction of the time, avoiding difficult trekking routes and long road journeys.',
    heliService2Title: 'Safety & Comfort',
    heliService2Desc: 'All flights are operated by DGCA-certified pilots with modern helicopters equipped with advanced safety systems and comfortable seating.',
    heliService3Title: 'Flexible Packages',
    heliService3Desc: 'We offer one-way, round-trip, and complete Char Dham helicopter packages customized for individual travelers and groups.',
    heliService4Title: 'Weather Monitoring',
    heliService4Desc: 'Real-time weather tracking ensures maximum safety with minimal delays. All flights are cleared only under safe conditions.',
    heliService5Title: 'Medical Assistance',
    heliService5Desc: 'Emergency medical support and evacuation services are available throughout the journey for your peace of mind.',
    heliService6Title: 'Certified Operators',
    heliService6Desc: 'Every operator on our platform is DGCA-licensed, fully insured, and vetted through rigorous background verification.',

    // ─── Tours Section ────────────────────────────────────────────────────
    toursSectionTitle: 'Curated Spiritual Tours',
    toursSectionSubtitle: 'From high-altitude pilgrimage packages to scenic Himalayan adventures — find your perfect journey.',
    tour1Title: 'Char Dham Helicopter Yatra',
    tour1Desc: 'A complete luxury package covering Yamunotri, Gangotri, Kedarnath, and Badrinath in 3–5 days with accommodation and meals.',
    tour1Badge: 'Most Popular',
    tour1Img: ['/images/chardham/y3.webp', '/images/chardham/g2.webp', '/images/chardham/k3.webp', '/images/chardham/b3.webp'],
    tour2Title: 'Do Dham Yatra',
    tour2Desc: 'Visit Kedarnath and Badrinath with helicopter transfers and guided temple visits. Perfect for a shorter pilgrimage.',
    tour2Badge: 'Best Value',
    tour2Img: ['/images/chardham/k1.webp', '/images/chardham/b1.webp', '/images/chardham/k2.webp'],
    tour3Title: 'Shree Khatu Shyam Yatra',
    tour3Desc: 'Khatu Shyam Temple is a revered Hindu temple dedicated to Lord Shyam, believed to be Barbarika from the Mahabharata, attracting millions of devotees seeking blessings, faith, and spiritual streng',
    tour3Badge: 'Adventure',
    tour3Img: ['/images/khatu/k1.webp', '/images/khatu/k2.webp', '/images/chalo/khatu.webp'],
    tour4Title: 'Chalo Series',
    tour4Desc: 'Personalized itineraries designed according to your schedule, group size, and spiritual preferences.',
    tour4Badge: 'Customizable',
    tour4Img: ['/images/chalo/Udaipur.webp', '/images/chalo/rishikesh.webp', '/images/chalo/manali.webp'],
    // ─── Static Pages ─────────────────────────────────────────────────────
    // About Us
    aboutUsTitle: 'About Us',
    aboutUsHero: 'MapsMyWay is your premier partner for spiritual and leisure travel across India, specializing in seamless helicopter services and curated tour packages.',
    aboutUsMission: 'We believe that spiritual journeys should be accessible, safe, and comfortable for everyone. Our mission is to remove the logistical barriers to pilgrimage, allowing you to focus on your spiritual connection. By leveraging technology and local expertise, we provide reliable bookings and transparent services that pilgrims can trust.',
    aboutUsStory: 'Founded by experts in the travel and hospitality industry, MapsMyWay started with a simple observation: Booking helicopter services for Char Dham was often confusing and unreliable. Today, we have expanded our reach to offer complete travel solutions, including luxury stays in Haridwar, premium cab services, and guided spiritual tours.',
    // Services
    servicesTitle: 'Our Services',
    servicesHero: 'From the skies to the roads, MapsMyWay provides comprehensive travel solutions designed for comfort and spiritual peace.',
    servicesHeliTitle: 'Helicopter Bookings',
    servicesHeliDesc: 'We provide instant booking for helicopter shuttles to Kedarnath, Badrinath, Gangotri, and Yamunotri. Save days of trekking and experience the breathtaking views of the Himalayas with our verified partners.',
    servicesToursTitle: 'Char Dham Tour Packages',
    servicesToursDesc: 'Our all-inclusive packages take the stress out of planning. We handle everything from transportation and accommodation to registration and guide services.',
    servicesTransportTitle: 'Premium Transport & Housing',
    servicesTransportDesc: 'Experience spiritual Haridwar and the gateway to the Himalayas with our premium cab services and hotel tie-ups.',
    // Pricing
    pricingTitle: 'Pricing',
    pricingHero: 'Transparent, fair, and standardized pricing for all our services. We believe in value without compromise.',
    // FAQs
    faqTitle: 'Frequently Asked Questions',
    faqHero: 'Find quick answers to common questions about helicopter bookings, travel registration, and more.',
    // Policies
    cancellationPolicyTitle: 'Cancellation Policy',
    cancellationPolicyHero: 'We understand that plans can change. Here is how we handle cancellations and refunds at MapsMyWay.',
    termsTitle: 'Terms & Conditions',
    termsLastUpdated: 'February 25, 2026',
    privacyPolicyTitle: 'Privacy Policy',
    privacyPolicyHero: 'Your privacy is important to us. Learn how we handle your personal data.',
    // Partner With Us
    partnerWithUsTitle: 'Partner With Us',
    partnerWithUsHero: "Join India's fastest-growing spiritual travel platform. We work with operators, hotels, and travel agencies to provide unparalleled services.",
    // Help Center
    helpCenterTitle: 'Help Center',
    helpCenterHero: 'Find answers, get support, and learn how to make the most of your spiritual journey with MapsMyWay.',
};


// ─── Context ──────────────────────────────────────────────────────────────────

const ConfigContext = createContext<ConfigContextValue>({
    config: CONFIG_DEFAULTS,
    loading: true,
    refresh: async () => { },
});

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ConfigProvider({ children }: { children: React.ReactNode }) {
    const [config, setConfig] = useState<ConfigMap>(CONFIG_DEFAULTS);
    const [loading, setLoading] = useState(true);

    const fetchConfig = useCallback(async () => {
        try {
            const res = await apiClient.get('/config');
            const fetched = res.data?.data?.config ?? {};
            const merged = { ...CONFIG_DEFAULTS, ...fetched };
            setConfig(merged);
            // Cache in window for fast access by non-React code
            (window as unknown as { __mmwConfig: ConfigMap }).__mmwConfig = merged;
        } catch {
            // Non-fatal — defaults remain active
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchConfig();

        // Listen for live updates dispatched by the Website Manager after a save
        const handler = (e: Event) => {
            const detail = (e as CustomEvent<ConfigMap>).detail;
            if (detail) {
                setConfig((prev) => {
                    const updated = { ...prev, ...detail };
                    (window as unknown as { __mmwConfig: ConfigMap }).__mmwConfig = updated;
                    return updated;
                });
            }
        };

        window.addEventListener('mmw:config-updated', handler);
        return () => window.removeEventListener('mmw:config-updated', handler);
    }, [fetchConfig]);

    return (
        <ConfigContext.Provider value={{ config, loading, refresh: fetchConfig }}>
            {children}
        </ConfigContext.Provider>
    );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useConfig(): ConfigContextValue {
    return useContext(ConfigContext);
}

/**
 * Dispatch a live config update event (called by WebsiteManagerTab after save).
 */
export function dispatchConfigUpdate(newConfig: ConfigMap) {
    window.dispatchEvent(new CustomEvent('mmw:config-updated', { detail: newConfig }));
}
