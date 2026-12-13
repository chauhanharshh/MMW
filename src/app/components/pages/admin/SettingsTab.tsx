import { useState, useEffect, useCallback } from 'react';
import {
    Settings, Loader2, Save, RotateCcw, AlertCircle, CheckCircle, Image
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Skeleton } from '../../ui/skeleton';
import { api } from '../../../../lib/api';

type ConfigMap = Record<string, string | boolean | number>;

const DEFAULTS: ConfigMap = {
    platformName: 'MapsMyWay',
    supportEmail: 'support@mapsmyway.com',
    homepageBannerText: 'Book helicopter rides across the Himalayas',
    logoUrl: '',
    faviconUrl: '',
    themeColor: '#1e3a8a',
    darkMode: false,
};

const FIELD_LABELS: Record<string, string> = {
    platformName: 'Platform Name',
    supportEmail: 'Support Email',
    homepageBannerText: 'Homepage Banner Text',
    logoUrl: 'Logo URL',
    faviconUrl: 'Favicon URL',
    themeColor: 'Theme Color',
    darkMode: 'Dark Mode',
};

export function SettingsTab() {
    const [config, setConfig] = useState<ConfigMap>({ ...DEFAULTS });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const fetchConfig = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.getPlatformConfig();
            setConfig({ ...DEFAULTS, ...(data as ConfigMap) });
        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Failed to load config');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchConfig(); }, [fetchConfig]);

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        setSuccess(false);
        try {
            const pairs = Object.entries(config).map(([key, value]) => ({ key, value }));
            await api.updatePlatformConfig(pairs);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 4000);
        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handleReset = () => {
        if (!confirm('Reset all settings to defaults? This will overwrite your current configuration.')) return;
        setConfig({ ...DEFAULTS });
    };

    const updateField = (key: string, value: string | boolean) => {
        setConfig((prev) => ({ ...prev, [key]: value }));
        setSuccess(false);
    };

    if (loading) {
        return (
            <Card>
                <CardContent className="p-6 space-y-4">
                    {Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Settings className="h-5 w-5" /> Platform Settings
                    </CardTitle>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={handleReset} disabled={saving}>
                            <RotateCcw className="h-4 w-4 mr-1" /> Reset Defaults
                        </Button>
                        <Button size="sm" onClick={handleSave} disabled={saving} className="bg-[#1e3a8a] hover:bg-[#1e3a8a]/90">
                            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
                            Save Settings
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Feedback */}
                {error && (
                    <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span className="text-sm">{error}</span>
                    </div>
                )}
                {success && (
                    <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
                        <CheckCircle className="h-4 w-4 shrink-0" />
                        <span className="text-sm">Settings saved successfully!</span>
                    </div>
                )}

                {/* Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Platform Name */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-700">{FIELD_LABELS.platformName}</label>
                        <input
                            type="text"
                            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 transition-colors focus:outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)] disabled:opacity-60"
                            value={String(config.platformName || '')}
                            onChange={(e) => updateField('platformName', e.target.value)}
                            disabled={saving}
                        />
                    </div>

                    {/* Support Email */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-700">{FIELD_LABELS.supportEmail}</label>
                        <input
                            type="email"
                            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 transition-colors focus:outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)] disabled:opacity-60"
                            value={String(config.supportEmail || '')}
                            onChange={(e) => updateField('supportEmail', e.target.value)}
                            disabled={saving}
                        />
                    </div>

                    {/* Homepage Banner Text */}
                    <div className="space-y-1 md:col-span-2">
                        <label className="text-sm font-medium text-slate-700">{FIELD_LABELS.homepageBannerText}</label>
                        <textarea
                            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 h-20 resize-none transition-colors focus:outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)] disabled:opacity-60"
                            value={String(config.homepageBannerText || '')}
                            onChange={(e) => updateField('homepageBannerText', e.target.value)}
                            disabled={saving}
                        />
                    </div>

                    {/* Logo URL */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-700">{FIELD_LABELS.logoUrl}</label>
                        <input
                            type="url"
                            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 transition-colors focus:outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)] disabled:opacity-60"
                            value={String(config.logoUrl || '')}
                            onChange={(e) => updateField('logoUrl', e.target.value)}
                            placeholder="https://..."
                            disabled={saving}
                        />
                        {config.logoUrl && (
                            <div className="mt-2 border rounded-lg p-2 bg-slate-50 inline-flex items-center gap-2">
                                <Image className="h-4 w-4 text-slate-400" />
                                <img
                                    src={String(config.logoUrl)}
                                    alt="Logo preview"
                                    className="h-8 object-contain"
                                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                />
                            </div>
                        )}
                    </div>

                    {/* Favicon URL */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-700">{FIELD_LABELS.faviconUrl}</label>
                        <input
                            type="url"
                            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 transition-colors focus:outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)] disabled:opacity-60"
                            value={String(config.faviconUrl || '')}
                            onChange={(e) => updateField('faviconUrl', e.target.value)}
                            placeholder="https://..."
                            disabled={saving}
                        />
                    </div>

                    {/* Theme Color */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-700">{FIELD_LABELS.themeColor}</label>
                        <div className="flex items-center gap-3">
                            <input
                                type="color"
                                className="h-10 w-16 border rounded-lg cursor-pointer"
                                value={String(config.themeColor || '#1e3a8a')}
                                onChange={(e) => updateField('themeColor', e.target.value)}
                                disabled={saving}
                            />
                            <input
                                type="text"
                                className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50 font-mono transition-colors focus:outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)] disabled:opacity-60"
                                value={String(config.themeColor || '#1e3a8a')}
                                onChange={(e) => updateField('themeColor', e.target.value)}
                                disabled={saving}
                            />
                        </div>
                    </div>

                    {/* Dark Mode Toggle */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-700">{FIELD_LABELS.darkMode}</label>
                        <div className="flex items-center gap-3 mt-2">
                            <button
                                type="button"
                                role="switch"
                                aria-checked={Boolean(config.darkMode)}
                                onClick={() => updateField('darkMode', !config.darkMode)}
                                disabled={saving}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${config.darkMode ? 'bg-blue-600' : 'bg-slate-200'
                                    }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${config.darkMode ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                />
                            </button>
                            <span className="text-sm text-slate-600">{config.darkMode ? 'Enabled' : 'Disabled'}</span>
                        </div>
                    </div>
                </div>

                {/* Audit Note */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-500">
                    All configuration changes are logged in the audit trail. Changes take effect immediately after saving.
                </div>
            </CardContent>
        </Card>
    );
}
