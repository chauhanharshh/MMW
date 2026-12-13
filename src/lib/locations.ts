/**
 * Char Dham Yatra – Canonical Helipad Locations (Frontend)
 *
 * Mirrors backend/src/config/locations.js.
 * Used as a fallback when /api/locations is unavailable,
 * and for TypeScript typing across the app.
 */

export interface Location {
    code: string;
    name: string;
    region: string;
}

export const LOCATIONS: Location[] = [
    // ── Dehradun ────────────────────────────────────────────────────────────
    { code: 'DEHRA', name: 'Dehradun (Sahastradhara Helipad)', region: 'Dehradun' },

    // ── Kedarnath Sector ────────────────────────────────────────────────────
    { code: 'PHATA', name: 'Phata Helipad', region: 'Kedarnath Sector' },
    { code: 'GUPTKASHI', name: 'Guptkashi Helipad', region: 'Kedarnath Sector' },
    { code: 'SERSI', name: 'Sersi Helipad', region: 'Kedarnath Sector' },
    { code: 'KEDAR', name: 'Kedarnath Helipad', region: 'Kedarnath Sector' },

    // ── Badrinath Sector ────────────────────────────────────────────────────
    { code: 'BADRI', name: 'Badrinath Helipad', region: 'Badrinath Sector' },
    { code: 'JOSHI', name: 'Joshimath Helipad', region: 'Badrinath Sector' },
    { code: 'GOVIND', name: 'Govindghat Helipad', region: 'Badrinath Sector' },

    // ── Yamunotri Sector ────────────────────────────────────────────────────
    { code: 'YAMUNO', name: 'Yamunotri (Kharsali Helipad)', region: 'Yamunotri Sector' },

    // ── Gangotri Sector ─────────────────────────────────────────────────────
    { code: 'HARSIL', name: 'Harsil Helipad (Gangotri route)', region: 'Gangotri Sector' },
];

/** Map from code → Location for O(1) display name lookup */
export const LOCATION_BY_CODE: Record<string, Location> = Object.fromEntries(
    LOCATIONS.map((l) => [l.code, l])
);

/** Regions in display order */
export const REGION_ORDER = [
    'Dehradun',
    'Kedarnath Sector',
    'Badrinath Sector',
    'Yamunotri Sector',
    'Gangotri Sector',
];

/** Locations grouped by region */
export const LOCATION_GROUPS: Record<string, Location[]> = LOCATIONS.reduce(
    (acc, loc) => {
        if (!acc[loc.region]) acc[loc.region] = [];
        acc[loc.region].push(loc);
        return acc;
    },
    {} as Record<string, Location[]>
);

/** Get display name for a code, falling back to the raw code */
export function getLocationName(code: string): string {
    return LOCATION_BY_CODE[code]?.name ?? code;
}
