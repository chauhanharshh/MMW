import { useState, useEffect, useRef, useMemo } from 'react';
import { MapPin, ChevronDown, Search, Check } from 'lucide-react';
import { LOCATIONS, LOCATION_BY_CODE, REGION_ORDER, LOCATION_GROUPS } from '../../../lib/locations';
import type { Location } from '../../../lib/locations';

interface LocationSelectProps {
    value: string; // location code e.g. "KEDAR"
    onChange: (code: string) => void;
    placeholder?: string;
    disabled?: boolean;
    id?: string;
}

export function LocationSelect({
    value,
    onChange,
    placeholder = 'Select helipad',
    disabled = false,
    id,
}: LocationSelectProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    const selectedLocation: Location | undefined = value ? LOCATION_BY_CODE[value] : undefined;

    // Filter locations based on search query
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return LOCATIONS;
        return LOCATIONS.filter(
            (l) =>
                l.name.toLowerCase().includes(q) ||
                l.region.toLowerCase().includes(q) ||
                l.code.toLowerCase().includes(q)
        );
    }, [search]);

    // Group the filtered results by region preserving region order
    const groupedFiltered = useMemo(() => {
        return REGION_ORDER.reduce<Record<string, Location[]>>((acc, region) => {
            const items = (LOCATION_GROUPS[region] || []).filter((l) =>
                filtered.some((f) => f.code === l.code)
            );
            if (items.length > 0) acc[region] = items;
            return acc;
        }, {});
    }, [filtered]);

    // Close when clicking outside
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
                setSearch('');
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // Focus search input when dropdown opens
    useEffect(() => {
        if (open) setTimeout(() => searchRef.current?.focus(), 50);
    }, [open]);

    const handleSelect = (code: string) => {
        onChange(code);
        setOpen(false);
        setSearch('');
    };

    const handleToggle = () => {
        if (!disabled) setOpen((o) => !o);
    };

    return (
        <div ref={containerRef} className="relative w-full" id={id}>
            {/* Trigger button */}
            <button
                type="button"
                onClick={handleToggle}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
                className={[
                    'relative w-full h-12 flex items-center gap-2 px-3 pl-10 border rounded-md text-left transition-colors text-sm',
                    open
                        ? 'border-[#1e3a8a] ring-2 ring-[#1e3a8a]/20'
                        : 'border-slate-200 hover:border-[#1e3a8a]',
                    disabled ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'bg-white cursor-pointer',
                    !selectedLocation ? 'text-slate-400' : 'text-slate-900',
                ].join(' ')}
            >
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 shrink-0" />
                <span className="flex-1 truncate">
                    {selectedLocation ? (
                        <span className="flex items-center gap-1.5">
                            <span className="text-base">🚁</span>
                            <span>{selectedLocation.name}</span>
                        </span>
                    ) : (
                        placeholder
                    )}
                </span>
                <ChevronDown
                    className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {/* Dropdown panel */}
            {open && (
                <div className="absolute z-50 mt-1 w-full min-w-[280px] bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden">
                    {/* Search box */}
                    <div className="p-2 border-b border-slate-100">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                ref={searchRef}
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search helipads…"
                                className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a]/20"
                            />
                        </div>
                    </div>

                    {/* Options list */}
                    <div className="max-h-72 overflow-y-auto" role="listbox">
                        {Object.keys(groupedFiltered).length === 0 ? (
                            <div className="px-4 py-6 text-center text-sm text-slate-500">
                                No helipads match "{search}"
                            </div>
                        ) : (
                            Object.entries(groupedFiltered).map(([region, locations]) => (
                                <div key={region}>
                                    {/* Region header */}
                                    <div className="px-3 pt-3 pb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50 sticky top-0">
                                        {region}
                                    </div>
                                    {/* Location options */}
                                    {locations.map((loc) => (
                                        <button
                                            key={loc.code}
                                            type="button"
                                            role="option"
                                            aria-selected={value === loc.code}
                                            onClick={() => handleSelect(loc.code)}
                                            className={[
                                                'w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-left transition-colors',
                                                value === loc.code
                                                    ? 'bg-blue-50 text-[#1e3a8a] font-medium'
                                                    : 'text-slate-700 hover:bg-slate-50',
                                            ].join(' ')}
                                        >
                                            <span className="text-base shrink-0">🚁</span>
                                            <span className="flex-1 truncate">{loc.name}</span>
                                            {value === loc.code && (
                                                <Check className="h-4 w-4 text-[#1e3a8a] shrink-0" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
