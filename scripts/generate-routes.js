import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function extractSlugs(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const slugs = [];
    const regex = /slug:\s*['"]([^'"]+)['"]/g;
    let match;
    while ((match = regex.exec(content)) !== null) {
        slugs.push(match[1]);
    }
    return slugs;
}

const treksDataPath = path.resolve(__dirname, '../src/lib/treks-data.ts');
const chaloDataPath = path.resolve(__dirname, '../src/lib/chalo-series-data.ts');

const treks = extractSlugs(treksDataPath);
const chalos = extractSlugs(chaloDataPath);

const staticRoutes = [
    '/',
    '/char-dham',
    '/helicopters',
    '/tours',
    '/treks',
    '/about-us',
    '/services',
    '/pricing',
    '/partner-with-us',
    '/help-center',
    '/terms',
    '/privacy',
    '/cancellation',
    '/faqs',
    '/chalo-series'
];

const allRoutes = [
    ...staticRoutes,
    ...treks.map(slug => `/treks/${slug}`),
    ...chalos.map(slug => `/chalo-series/${slug}`)
];

fs.writeFileSync(
    path.resolve(__dirname, 'routes.json'),
    JSON.stringify(allRoutes, null, 2)
);

console.log(`Generated routes.json with ${allRoutes.length} routes.`);
