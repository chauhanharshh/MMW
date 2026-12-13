import { useState, useEffect, useCallback } from 'react';
import {
    Save, RotateCcw, Loader2, CheckCircle, AlertCircle, History,
    Palette, FileText, Globe, Image, ChevronDown, ChevronUp, Eye
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/card';
import { Skeleton } from '../../ui/skeleton';
import { api } from '../../../../lib/api';
import { CONFIG_DEFAULTS, type ConfigMap, dispatchConfigUpdate } from '../../../../contexts/ConfigContext';

// ─── Types ───────────────────────────────────────────────────────────────────

type SubTab = 'branding' | 'content' | 'seo' | 'media' | 'staticPages';

interface Snapshot {
    _id: string;
    savedBy: { name: string; email: string } | null;
    changedKeys: string[];
    note: string;
    createdAt: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const INPUT_CLS =
    'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-50 disabled:bg-slate-50';

const TEXTAREA_CLS =
    'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white resize-none transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-50 disabled:bg-slate-50';

function Label({ children, htmlFor, hint }: { children: React.ReactNode; htmlFor?: string; hint?: string }) {
    return (
        <div className="mb-1">
            <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 mb-0.5">{children}</label>
            {hint && <p className="text-xs text-slate-400">{hint}</p>}
        </div>
    );
}

function FieldGroup({ label, htmlFor, hint, children, span2 = false }: {
    label: string; htmlFor?: string; hint?: string; children: React.ReactNode; span2?: boolean;
}) {
    return (
        <div className={span2 ? 'md:col-span-2 space-y-1' : 'space-y-1'}>
            <Label htmlFor={htmlFor} hint={hint}>{label}</Label>
            {children}
        </div>
    );
}

function ColorField({ label, hint, configKey, value, onChange, disabled }: {
    label: string; hint?: string; configKey: string; value: string;
    onChange: (k: string, v: string) => void; disabled: boolean;
}) {
    return (
        <FieldGroup label={label} hint={hint}>
            <div className="flex items-center gap-3">
                <input
                    type="color"
                    value={value || '#000000'}
                    onChange={(e) => onChange(configKey, e.target.value)}
                    disabled={disabled}
                    className="h-10 w-14 rounded-lg border border-slate-200 cursor-pointer disabled:opacity-50"
                    aria-label={label}
                />
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(configKey, e.target.value)}
                    disabled={disabled}
                    maxLength={7}
                    className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
                    placeholder="#1e3a8a"
                />
            </div>
        </FieldGroup>
    );
}

function Toggle({ label, hint, configKey, value, onChange, disabled }: {
    label: string; hint?: string; configKey: string; value: boolean;
    onChange: (k: string, v: boolean) => void; disabled: boolean;
}) {
    return (
        <FieldGroup label={label} hint={hint}>
            <button
                type="button"
                role="switch"
                aria-checked={value}
                onClick={() => onChange(configKey, !value)}
                disabled={disabled}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${value ? 'bg-blue-600' : 'bg-slate-200'} disabled:opacity-50`}
            >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
        </FieldGroup>
    );
}

function ImagePreview({ url }: { url: string }) {
    if (!url) return null;
    return (
        <div className="mt-2 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center h-24 w-full">
            <img
                src={url}
                alt="Preview"
                className="max-h-full max-w-full object-contain"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
        </div>
    );
}

// ─── Sub-Tabs ─────────────────────────────────────────────────────────────────

function BrandingSection({ config, onChange, saving }: { config: ConfigMap; onChange: (k: string, v: string | boolean) => void; saving: boolean }) {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Color Palette</h3>
                <p className="text-xs text-slate-500 mb-4">Define your platform's color scheme. Changes apply after saving.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                    <ColorField label="Primary Color" hint="Header, buttons, accents" configKey="themeColor" value={String(config.themeColor || '#1e3a8a')} onChange={onChange} disabled={saving} />
                    <ColorField label="Secondary Color" hint="Hover states, highlights" configKey="secondaryColor" value={String(config.secondaryColor || '#2563eb')} onChange={onChange} disabled={saving} />
                    <ColorField label="Button Color" hint="CTA button background" configKey="buttonColor" value={String(config.buttonColor || '#1e3a8a')} onChange={onChange} disabled={saving} />
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Platform Identity</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                    <FieldGroup label="Platform Name" htmlFor="platformName">
                        <input id="platformName" type="text" className={INPUT_CLS} value={String(config.platformName || '')} onChange={(e) => onChange('platformName', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Support Email" htmlFor="supportEmail">
                        <input id="supportEmail" type="email" className={INPUT_CLS} value={String(config.supportEmail || '')} onChange={(e) => onChange('supportEmail', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Appearance</h3>
                <div className="mt-4">
                    <Toggle label="Dark Mode" hint="Enable site-wide dark theme (requires frontend support)" configKey="darkMode" value={Boolean(config.darkMode)} onChange={onChange} disabled={saving} />
                </div>
            </div>
        </div>
    );
}

function ContentSection({ config, onChange, saving }: { config: ConfigMap; onChange: (k: string, v: string | boolean) => void; saving: boolean }) {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Hero Section</h3>
                <p className="text-xs text-slate-500 mb-4">Text displayed in the main homepage hero area.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="Hero Title (H1)" htmlFor="heroTitle" hint="Main headline — keep under 60 chars" span2>
                        <input id="heroTitle" type="text" className={INPUT_CLS} value={String(config.heroTitle || '')} onChange={(e) => onChange('heroTitle', e.target.value)} disabled={saving} maxLength={120} />
                    </FieldGroup>
                    <FieldGroup label="Hero Subtitle" htmlFor="heroSubtitle" span2>
                        <input id="heroSubtitle" type="text" className={INPUT_CLS} value={String(config.heroSubtitle || '')} onChange={(e) => onChange('heroSubtitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="CTA Button Text" htmlFor="heroCtaText" hint="Text on the main search/book button">
                        <input id="heroCtaText" type="text" className={INPUT_CLS} value={String(config.heroCtaText || '')} onChange={(e) => onChange('heroCtaText', e.target.value)} disabled={saving} maxLength={40} />
                    </FieldGroup>
                    <FieldGroup label="Promo Banner Text" htmlFor="homepageBannerText" hint="Slim bar at the top of the page">
                        <input id="homepageBannerText" type="text" className={INPUT_CLS} value={String(config.homepageBannerText || '')} onChange={(e) => onChange('homepageBannerText', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Features Section</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                    <FieldGroup label="Section Title" htmlFor="featuresTitle">
                        <input id="featuresTitle" type="text" className={INPUT_CLS} value={String(config.featuresTitle || '')} onChange={(e) => onChange('featuresTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Section Subtitle" htmlFor="featuresSubtitle">
                        <input id="featuresSubtitle" type="text" className={INPUT_CLS} value={String(config.featuresSubtitle || '')} onChange={(e) => onChange('featuresSubtitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Footer</h3>
                <div className="mt-4">
                    <FieldGroup label="Footer Tagline" htmlFor="footerTagline">
                        <input id="footerTagline" type="text" className={INPUT_CLS} value={String(config.footerTagline || '')} onChange={(e) => onChange('footerTagline', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Char Dham Section</h3>
                <p className="text-xs text-slate-500 mb-4">Section header and per-destination text shown on the homepage.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="Section Title" htmlFor="charDhamSectionTitle">
                        <input id="charDhamSectionTitle" type="text" className={INPUT_CLS} value={String(config.charDhamSectionTitle || '')} onChange={(e) => onChange('charDhamSectionTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Section Subtitle" htmlFor="charDhamSectionSubtitle">
                        <input id="charDhamSectionSubtitle" type="text" className={INPUT_CLS} value={String(config.charDhamSectionSubtitle || '')} onChange={(e) => onChange('charDhamSectionSubtitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    {(['Yamunotri', 'Gangotri', 'Kedarnath', 'Badrinath'] as const).map((d) => {
                        const key = `charDham${d}` as const;
                        return (
                            <>
                                <FieldGroup key={`${key}Title`} label={`${d} Title`} htmlFor={`${key}Title`}>
                                    <input id={`${key}Title`} type="text" className={INPUT_CLS} value={String(config[`${key}Title`] || '')} onChange={(e) => onChange(`${key}Title`, e.target.value)} disabled={saving} />
                                </FieldGroup>
                                <FieldGroup key={`${key}Desc`} label={`${d} Description`} htmlFor={`${key}Desc`}>
                                    <textarea id={`${key}Desc`} className={`${TEXTAREA_CLS} h-20`} value={String(config[`${key}Desc`] || '')} onChange={(e) => onChange(`${key}Desc`, e.target.value)} disabled={saving} />
                                </FieldGroup>
                            </>
                        );
                    })}
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Helicopter Services Section</h3>
                <p className="text-xs text-slate-500 mb-4">Titles and descriptions for the 6 service cards.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="Section Title" htmlFor="heliSectionTitle">
                        <input id="heliSectionTitle" type="text" className={INPUT_CLS} value={String(config.heliSectionTitle || '')} onChange={(e) => onChange('heliSectionTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Section Subtitle" htmlFor="heliSectionSubtitle">
                        <input id="heliSectionSubtitle" type="text" className={INPUT_CLS} value={String(config.heliSectionSubtitle || '')} onChange={(e) => onChange('heliSectionSubtitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                        <>
                            <FieldGroup key={`heliService${n}Title`} label={`Service ${n} Title`} htmlFor={`heliService${n}Title`}>
                                <input id={`heliService${n}Title`} type="text" className={INPUT_CLS} value={String(config[`heliService${n}Title`] || '')} onChange={(e) => onChange(`heliService${n}Title`, e.target.value)} disabled={saving} />
                            </FieldGroup>
                            <FieldGroup key={`heliService${n}Desc`} label={`Service ${n} Description`} htmlFor={`heliService${n}Desc`}>
                                <textarea id={`heliService${n}Desc`} className={`${TEXTAREA_CLS} h-16`} value={String(config[`heliService${n}Desc`] || '')} onChange={(e) => onChange(`heliService${n}Desc`, e.target.value)} disabled={saving} />
                            </FieldGroup>
                        </>
                    ))}
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Tours Section</h3>
                <p className="text-xs text-slate-500 mb-4">Titles, descriptions, and badges for the 4 tour cards.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="Section Title" htmlFor="toursSectionTitle">
                        <input id="toursSectionTitle" type="text" className={INPUT_CLS} value={String(config.toursSectionTitle || '')} onChange={(e) => onChange('toursSectionTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Section Subtitle" htmlFor="toursSectionSubtitle">
                        <input id="toursSectionSubtitle" type="text" className={INPUT_CLS} value={String(config.toursSectionSubtitle || '')} onChange={(e) => onChange('toursSectionSubtitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    {[1, 2, 3, 4].map((n) => (
                        <>
                            <FieldGroup key={`tour${n}Title`} label={`Tour ${n} Title`} htmlFor={`tour${n}Title`}>
                                <input id={`tour${n}Title`} type="text" className={INPUT_CLS} value={String(config[`tour${n}Title`] || '')} onChange={(e) => onChange(`tour${n}Title`, e.target.value)} disabled={saving} />
                            </FieldGroup>
                            <FieldGroup key={`tour${n}Badge`} label={`Tour ${n} Badge`} htmlFor={`tour${n}Badge`}>
                                <input id={`tour${n}Badge`} type="text" className={INPUT_CLS} value={String(config[`tour${n}Badge`] || '')} onChange={(e) => onChange(`tour${n}Badge`, e.target.value)} disabled={saving} placeholder="e.g. Most Popular" />
                            </FieldGroup>
                            <FieldGroup key={`tour${n}Desc`} label={`Tour ${n} Description`} htmlFor={`tour${n}Desc`} span2>
                                <textarea id={`tour${n}Desc`} className={`${TEXTAREA_CLS} h-16`} value={String(config[`tour${n}Desc`] || '')} onChange={(e) => onChange(`tour${n}Desc`, e.target.value)} disabled={saving} />
                            </FieldGroup>
                        </>
                    ))}
                </div>
            </div>
        </div>
    );
}

function SeoSection({ config, onChange, saving }: { config: ConfigMap; onChange: (k: string, v: string | boolean) => void; saving: boolean }) {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Page Meta</h3>
                <p className="text-xs text-slate-500 mb-4">These values populate the &lt;head&gt; tags of the site.</p>
                <div className="grid grid-cols-1 gap-5">
                    <FieldGroup label="Page Title" htmlFor="seoTitle" hint="Shown in browser tab and Google results. Optimal: 50–60 chars.">
                        <input id="seoTitle" type="text" className={INPUT_CLS} value={String(config.seoTitle || '')} onChange={(e) => onChange('seoTitle', e.target.value)} disabled={saving} maxLength={70} />
                        <p className="text-xs text-slate-400 mt-1">{String(config.seoTitle || '').length}/70 chars</p>
                    </FieldGroup>
                    <FieldGroup label="Meta Description" htmlFor="seoDescription" hint="Shown in search result snippets. Optimal: 150–160 chars.">
                        <textarea id="seoDescription" className={`${TEXTAREA_CLS} h-20`} value={String(config.seoDescription || '')} onChange={(e) => onChange('seoDescription', e.target.value)} disabled={saving} maxLength={160} />
                        <p className="text-xs text-slate-400 mt-1">{String(config.seoDescription || '').length}/160 chars</p>
                    </FieldGroup>
                    <FieldGroup label="Canonical URL" htmlFor="canonicalUrl" hint="Preferred URL for this page (prevents duplicate content)">
                        <input id="canonicalUrl" type="url" className={INPUT_CLS} value={String(config.canonicalUrl || '')} onChange={(e) => onChange('canonicalUrl', e.target.value)} disabled={saving} placeholder="https://mapsmyway.com" />
                    </FieldGroup>
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Open Graph (Social Sharing)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                    <FieldGroup label="OG Title" htmlFor="ogTitle">
                        <input id="ogTitle" type="text" className={INPUT_CLS} value={String(config.ogTitle || '')} onChange={(e) => onChange('ogTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="OG Image URL" htmlFor="ogImage" hint="Recommended: 1200×630px">
                        <input id="ogImage" type="url" className={INPUT_CLS} value={String(config.ogImage || '')} onChange={(e) => onChange('ogImage', e.target.value)} disabled={saving} placeholder="https://..." />
                    </FieldGroup>
                    <FieldGroup label="OG Description" htmlFor="ogDescription" span2>
                        <textarea id="ogDescription" className={`${TEXTAREA_CLS} h-16`} value={String(config.ogDescription || '')} onChange={(e) => onChange('ogDescription', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Crawling & Indexing</h3>
                <div className="mt-4">
                    <Toggle label="Allow Search Engine Indexing" hint="When off, adds noindex/nofollow to robots meta tag" configKey="robotsIndexing" value={Boolean(config.robotsIndexing)} onChange={onChange} disabled={saving} />
                </div>
            </div>
        </div>
    );
}

function MediaSection({ config, onChange, saving }: { config: ConfigMap; onChange: (k: string, v: string | boolean) => void; saving: boolean }) {
    return (
        <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-xs text-blue-700">
                <strong>Note:</strong> Paste direct image URLs (CDN, Firebase Storage, or Cloudinary). Image upload to cloud storage can be added later when a storage bucket is configured.
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FieldGroup label="Logo URL" htmlFor="logoUrl" hint="Displayed in the site header">
                    <input id="logoUrl" type="url" className={INPUT_CLS} value={String(config.logoUrl || '')} onChange={(e) => onChange('logoUrl', e.target.value)} disabled={saving} placeholder="https://..." />
                    <ImagePreview url={String(config.logoUrl || '')} />
                </FieldGroup>
                <FieldGroup label="Favicon URL" htmlFor="faviconUrl" hint="Browser tab icon (recommend 32×32 PNG)">
                    <input id="faviconUrl" type="url" className={INPUT_CLS} value={String(config.faviconUrl || '')} onChange={(e) => onChange('faviconUrl', e.target.value)} disabled={saving} placeholder="https://..." />
                    <ImagePreview url={String(config.faviconUrl || '')} />
                </FieldGroup>
                <FieldGroup label="Hero Background Image" htmlFor="heroBgImage" hint="Full-width hero section background (recommend 1920×800px)" span2>
                    <input id="heroBgImage" type="url" className={INPUT_CLS} value={String(config.heroBgImage || '')} onChange={(e) => onChange('heroBgImage', e.target.value)} disabled={saving} placeholder="https://..." />
                    <ImagePreview url={String(config.heroBgImage || '')} />
                </FieldGroup>
                <FieldGroup label="Promo Banner Image" htmlFor="bannerImage" hint="Optional background for the promotional banner" span2>
                    <input id="bannerImage" type="url" className={INPUT_CLS} value={String(config.bannerImage || '')} onChange={(e) => onChange('bannerImage', e.target.value)} disabled={saving} placeholder="https://..." />
                    <ImagePreview url={String(config.bannerImage || '')} />
                </FieldGroup>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Char Dham Destination Images</h3>
                <p className="text-xs text-slate-500 mb-4">One image per destination shown in the tabbed slider. Recommend 900×600px.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {(['Yamunotri', 'Gangotri', 'Kedarnath', 'Badrinath'] as const).map((d) => {
                        const key = `charDham${d}Img`;
                        return (
                            <FieldGroup key={key} label={`${d} Image URL`} htmlFor={key}>
                                <input id={key} type="url" className={INPUT_CLS} value={String(config[key] || '')} onChange={(e) => onChange(key, e.target.value)} disabled={saving} placeholder="https://..." />
                                <ImagePreview url={String(config[key] || '')} />
                            </FieldGroup>
                        );
                    })}
                </div>
            </div>
            <hr className="border-slate-100" />
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Tour Card Images</h3>
                <p className="text-xs text-slate-500 mb-4">Cover image for each tour card. Recommend 600×338px (16:9).</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map((n) => {
                        const key = `tour${n}Img`;
                        const title = String(config[`tour${n}Title`] || `Tour ${n}`);
                        return (
                            <FieldGroup key={key} label={`${title} Image`} htmlFor={key}>
                                <input id={key} type="url" className={INPUT_CLS} value={String(config[key] || '')} onChange={(e) => onChange(key, e.target.value)} disabled={saving} placeholder="https://..." />
                                <ImagePreview url={String(config[key] || '')} />
                            </FieldGroup>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

function StaticPagesSection({ config, onChange, saving }: { config: ConfigMap; onChange: (k: string, v: string | boolean) => void; saving: boolean }) {
    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-4 border-b pb-2">About Us Page</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="Page Title" htmlFor="aboutUsTitle">
                        <input id="aboutUsTitle" type="text" className={INPUT_CLS} value={String(config.aboutUsTitle || '')} onChange={(e) => onChange('aboutUsTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Hero Description" htmlFor="aboutUsHero" span2>
                        <textarea id="aboutUsHero" className={`${TEXTAREA_CLS} h-20`} value={String(config.aboutUsHero || '')} onChange={(e) => onChange('aboutUsHero', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Our Mission" htmlFor="aboutUsMission" span2>
                        <textarea id="aboutUsMission" className={`${TEXTAREA_CLS} h-24`} value={String(config.aboutUsMission || '')} onChange={(e) => onChange('aboutUsMission', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Our Story" htmlFor="aboutUsStory" span2>
                        <textarea id="aboutUsStory" className={`${TEXTAREA_CLS} h-24`} value={String(config.aboutUsStory || '')} onChange={(e) => onChange('aboutUsStory', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>

            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-4 border-b pb-2">Our Services Page</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="Page Title" htmlFor="servicesTitle">
                        <input id="servicesTitle" type="text" className={INPUT_CLS} value={String(config.servicesTitle || '')} onChange={(e) => onChange('servicesTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Hero Description" htmlFor="servicesHero" span2>
                        <textarea id="servicesHero" className={`${TEXTAREA_CLS} h-20`} value={String(config.servicesHero || '')} onChange={(e) => onChange('servicesHero', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Helicopter Title" htmlFor="servicesHeliTitle">
                        <input id="servicesHeliTitle" type="text" className={INPUT_CLS} value={String(config.servicesHeliTitle || '')} onChange={(e) => onChange('servicesHeliTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Helicopter Description" htmlFor="servicesHeliDesc">
                        <textarea id="servicesHeliDesc" className={`${TEXTAREA_CLS} h-20`} value={String(config.servicesHeliDesc || '')} onChange={(e) => onChange('servicesHeliDesc', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Tours Title" htmlFor="servicesToursTitle">
                        <input id="servicesToursTitle" type="text" className={INPUT_CLS} value={String(config.servicesToursTitle || '')} onChange={(e) => onChange('servicesToursTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Tours Description" htmlFor="servicesToursDesc">
                        <textarea id="servicesToursDesc" className={`${TEXTAREA_CLS} h-20`} value={String(config.servicesToursDesc || '')} onChange={(e) => onChange('servicesToursDesc', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Transport Title" htmlFor="servicesTransportTitle">
                        <input id="servicesTransportTitle" type="text" className={INPUT_CLS} value={String(config.servicesTransportTitle || '')} onChange={(e) => onChange('servicesTransportTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Transport Description" htmlFor="servicesTransportDesc">
                        <textarea id="servicesTransportDesc" className={`${TEXTAREA_CLS} h-20`} value={String(config.servicesTransportDesc || '')} onChange={(e) => onChange('servicesTransportDesc', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>

            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-4 border-b pb-2">Pricing Page</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="Page Title" htmlFor="pricingTitle">
                        <input id="pricingTitle" type="text" className={INPUT_CLS} value={String(config.pricingTitle || '')} onChange={(e) => onChange('pricingTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Hero Description" htmlFor="pricingHero" span2>
                        <textarea id="pricingHero" className={`${TEXTAREA_CLS} h-20`} value={String(config.pricingHero || '')} onChange={(e) => onChange('pricingHero', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>

            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-4 border-b pb-2">Help & FAQs</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="FAQ Title" htmlFor="faqTitle">
                        <input id="faqTitle" type="text" className={INPUT_CLS} value={String(config.faqTitle || '')} onChange={(e) => onChange('faqTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="FAQ Hero" htmlFor="faqHero">
                        <input id="faqHero" type="text" className={INPUT_CLS} value={String(config.faqHero || '')} onChange={(e) => onChange('faqHero', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Help Center Title" htmlFor="helpCenterTitle">
                        <input id="helpCenterTitle" type="text" className={INPUT_CLS} value={String(config.helpCenterTitle || '')} onChange={(e) => onChange('helpCenterTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Help Center Hero" htmlFor="helpCenterHero">
                        <input id="helpCenterHero" type="text" className={INPUT_CLS} value={String(config.helpCenterHero || '')} onChange={(e) => onChange('helpCenterHero', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>

            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-4 border-b pb-2">Policies & Terms</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="Cancellation Title" htmlFor="cancellationPolicyTitle">
                        <input id="cancellationPolicyTitle" type="text" className={INPUT_CLS} value={String(config.cancellationPolicyTitle || '')} onChange={(e) => onChange('cancellationPolicyTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Cancellation Hero" htmlFor="cancellationPolicyHero">
                        <input id="cancellationPolicyHero" type="text" className={INPUT_CLS} value={String(config.cancellationPolicyHero || '')} onChange={(e) => onChange('cancellationPolicyHero', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Terms Title" htmlFor="termsTitle">
                        <input id="termsTitle" type="text" className={INPUT_CLS} value={String(config.termsTitle || '')} onChange={(e) => onChange('termsTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Terms Last Updated" htmlFor="termsLastUpdated">
                        <input id="termsLastUpdated" type="text" className={INPUT_CLS} value={String(config.termsLastUpdated || '')} onChange={(e) => onChange('termsLastUpdated', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Privacy Title" htmlFor="privacyPolicyTitle">
                        <input id="privacyPolicyTitle" type="text" className={INPUT_CLS} value={String(config.privacyPolicyTitle || '')} onChange={(e) => onChange('privacyPolicyTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Privacy Hero" htmlFor="privacyPolicyHero">
                        <input id="privacyPolicyHero" type="text" className={INPUT_CLS} value={String(config.privacyPolicyHero || '')} onChange={(e) => onChange('privacyPolicyHero', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>

            <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-4 border-b pb-2">Partnerships</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <FieldGroup label="Partner Title" htmlFor="partnerWithUsTitle">
                        <input id="partnerWithUsTitle" type="text" className={INPUT_CLS} value={String(config.partnerWithUsTitle || '')} onChange={(e) => onChange('partnerWithUsTitle', e.target.value)} disabled={saving} />
                    </FieldGroup>
                    <FieldGroup label="Partner Hero" htmlFor="partnerWithUsHero" span2>
                        <textarea id="partnerWithUsHero" className={`${TEXTAREA_CLS} h-20`} value={String(config.partnerWithUsHero || '')} onChange={(e) => onChange('partnerWithUsHero', e.target.value)} disabled={saving} />
                    </FieldGroup>
                </div>
            </div>
        </div>
    );
}

// ─── Rollback Panel ───────────────────────────────────────────────────────────

function RollbackPanel({ onRestored, disabled }: { onRestored: (config: Record<string, unknown>) => void; disabled: boolean }) {
    const [open, setOpen] = useState(false);
    const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
    const [loading, setLoading] = useState(false);
    const [restoringId, setRestoringId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchSnapshots = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.getConfigSnapshots();
            setSnapshots(data);
        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Failed to load history');
        } finally {
            setLoading(false);
        }
    };

    const handleOpen = () => {
        setOpen((o) => {
            if (!o) fetchSnapshots();
            return !o;
        });
    };

    const handleRestore = async (id: string) => {
        if (!confirm('Restore this configuration? Current settings will be overwritten.')) return;
        setRestoringId(id);
        try {
            const config = await api.restoreConfigSnapshot(id);
            onRestored(config);
            setOpen(false);
        } catch (err: unknown) {
            alert((err as { message?: string })?.message || 'Restore failed');
        } finally {
            setRestoringId(null);
        }
    };

    const fmt = (iso: string) =>
        new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    return (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
            <button
                type="button"
                onClick={handleOpen}
                disabled={disabled}
                className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition-colors disabled:opacity-50"
            >
                <span className="flex items-center gap-2">
                    <History className="h-4 w-4 text-slate-500" />
                    Version History & Rollback
                </span>
                {open ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
            </button>

            {open && (
                <div className="p-4 border-t border-slate-200 space-y-3">
                    {loading && (
                        <div className="space-y-2">
                            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
                        </div>
                    )}
                    {error && (
                        <div className="flex items-center gap-2 text-red-600 text-sm">
                            <AlertCircle className="h-4 w-4" /> {error}
                        </div>
                    )}
                    {!loading && !error && snapshots.length === 0 && (
                        <p className="text-sm text-slate-500 text-center py-4">No snapshots yet. Save a configuration to start tracking history.</p>
                    )}
                    {!loading && snapshots.map((snap) => (
                        <div key={snap._id} className="flex items-start justify-between gap-3 p-3 bg-white border border-slate-100 rounded-lg">
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-slate-800">{fmt(snap.createdAt)}</p>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    By {snap.savedBy?.name ?? 'Admin'} · {snap.changedKeys.length} key{snap.changedKeys.length !== 1 ? 's' : ''} changed
                                </p>
                                {snap.changedKeys.length > 0 && (
                                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                                        {snap.changedKeys.slice(0, 5).join(', ')}{snap.changedKeys.length > 5 ? '…' : ''}
                                    </p>
                                )}
                            </div>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRestore(snap._id)}
                                disabled={!!restoringId}
                                className="shrink-0 text-xs"
                            >
                                {restoringId === snap._id ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Restore'}
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────

const SUB_TABS: { id: SubTab; label: string; icon: React.ReactNode }[] = [
    { id: 'branding', label: 'Branding', icon: <Palette className="h-4 w-4" /> },
    { id: 'content', label: 'Content', icon: <FileText className="h-4 w-4" /> },
    { id: 'staticPages', label: 'Static Pages', icon: <FileText className="h-4 w-4" /> },
    { id: 'seo', label: 'SEO', icon: <Globe className="h-4 w-4" /> },
    { id: 'media', label: 'Media', icon: <Image className="h-4 w-4" /> },
];

export function WebsiteManagerTab() {
    const [config, setConfig] = useState<ConfigMap>({ ...CONFIG_DEFAULTS });
    const [subTab, setSubTab] = useState<SubTab>('branding');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    const fetchConfig = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.getPlatformConfig();
            setConfig({ ...CONFIG_DEFAULTS, ...(data as ConfigMap) });
        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Failed to load configuration');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchConfig(); }, [fetchConfig]);

    const updateField = (key: string, value: string | boolean) => {
        setConfig((prev) => ({ ...prev, [key]: value }));
        setHasChanges(true);
        setSuccess(false);
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        setSuccess(false);
        try {
            const pairs = Object.entries(config).map(([key, value]) => ({ key, value }));
            const saved = await api.updatePlatformConfig(pairs);
            // Live-update all consumers (homepage hero, etc.)
            dispatchConfigUpdate(saved as ConfigMap);
            setSuccess(true);
            setHasChanges(false);
            setTimeout(() => setSuccess(false), 5000);
        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handleReset = () => {
        if (!confirm('Reset all settings to defaults? Your unsaved changes will be lost.')) return;
        setConfig({ ...CONFIG_DEFAULTS });
        setHasChanges(true);
        setSuccess(false);
    };

    const handleRestored = (restoredConfig: Record<string, unknown>) => {
        setConfig({ ...CONFIG_DEFAULTS, ...(restoredConfig as ConfigMap) });
        dispatchConfigUpdate(restoredConfig as ConfigMap);
        setHasChanges(false);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 4000);
    };

    if (loading) {
        return (
            <Card>
                <CardContent className="p-6 space-y-4">
                    <Skeleton className="h-8 w-48" />
                    <div className="grid grid-cols-2 gap-4">
                        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header card */}
            <Card>
                <CardHeader className="pb-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div>
                            <CardTitle className="text-base font-semibold text-slate-900">Website Manager</CardTitle>
                            <CardDescription className="text-sm text-slate-500 mt-1">
                                Control your platform's branding, content, SEO and media. Changes are applied live after saving.
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Button variant="outline" size="sm" onClick={handleReset} disabled={saving}>
                                <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                                Defaults
                            </Button>
                            <Button
                                size="sm"
                                onClick={handleSave}
                                disabled={saving || !hasChanges}
                                className="bg-[#1e3a8a] hover:bg-[#1e3a8a]/90 text-white min-w-[120px]"
                            >
                                {saving
                                    ? <><Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />Saving…</>
                                    : <><Save className="h-3.5 w-3.5 mr-1.5" />Save Changes</>
                                }
                            </Button>
                        </div>
                    </div>

                    {/* Feedback */}
                    {error && (
                        <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2.5 text-sm mt-3">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-100 rounded-lg px-4 py-2.5 text-sm mt-3">
                            <CheckCircle className="h-4 w-4 shrink-0" />
                            Settings saved and applied live.
                        </div>
                    )}
                    {hasChanges && !success && !saving && (
                        <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-4 py-2.5 text-sm mt-3">
                            <Eye className="h-4 w-4 shrink-0" />
                            You have unsaved changes. Click "Save Changes" to apply.
                        </div>
                    )}
                </CardHeader>
            </Card>

            {/* Sub-tab navigation */}
            <div className="flex overflow-x-auto gap-1 bg-white border border-slate-200 rounded-xl p-1 w-full">
                {SUB_TABS.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSubTab(tab.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-150 ${subTab === tab.id
                            ? 'bg-[#1e3a8a] text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab content */}
            <Card>
                <CardContent className="p-6">
                    {subTab === 'branding' && <BrandingSection config={config} onChange={updateField} saving={saving} />}
                    {subTab === 'content' && <ContentSection config={config} onChange={updateField} saving={saving} />}
                    {subTab === 'staticPages' && <StaticPagesSection config={config} onChange={updateField} saving={saving} />}
                    {subTab === 'seo' && <SeoSection config={config} onChange={updateField} saving={saving} />}
                    {subTab === 'media' && <MediaSection config={config} onChange={updateField} saving={saving} />}
                </CardContent>
            </Card>

            {/* Version History & Rollback */}
            <RollbackPanel onRestored={handleRestored} disabled={saving} />

            {/* Audit trail note */}
            <p className="text-xs text-slate-400 text-center pb-2">
                All configuration changes are recorded in the audit log with admin identity and timestamp.
            </p>
        </div>
    );
}
