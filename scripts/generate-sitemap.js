import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROUTES_FILE = path.resolve(__dirname, 'routes.json');
const DIST_DIR = path.resolve(__dirname, '../dist');
const BASE_URL = 'https://mapsmyway.com';

if (!fs.existsSync(ROUTES_FILE)) {
    console.error('routes.json not found. Run generate-routes.js first.');
    process.exit(1);
}

const routes = JSON.parse(fs.readFileSync(ROUTES_FILE, 'utf-8'));

function generateSitemap() {
    const today = new Date().toISOString().split('T')[0];
    
    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    sitemap += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    for (const route of routes) {
        const url = `${BASE_URL}${route}`;
        const priority = route === '/' ? '1.0' : (route.includes('/treks/') || route.includes('/chalo-series/') ? '0.8' : '0.6');
        sitemap += `  <url>\n`;
        sitemap += `    <loc>${url}</loc>\n`;
        sitemap += `    <lastmod>${today}</lastmod>\n`;
        sitemap += `    <changefreq>weekly</changefreq>\n`;
        sitemap += `    <priority>${priority}</priority>\n`;
        sitemap += `  </url>\n`;
    }

    sitemap += `</urlset>`;

    const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
    fs.writeFileSync(sitemapPath, sitemap);
    console.log(`Generated sitemap.xml at ${sitemapPath} with ${routes.length} URLs.`);
}

generateSitemap();
