import puppeteer from 'puppeteer';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 5174;
const DIST_DIR = path.resolve(__dirname, '../dist');
const ROUTES_FILE = path.resolve(__dirname, 'routes.json');

if (!fs.existsSync(ROUTES_FILE)) {
    console.error('routes.json not found. Run generate-routes.js first.');
    process.exit(1);
}

const routes = JSON.parse(fs.readFileSync(ROUTES_FILE, 'utf-8'));

async function startServer() {
    const app = express();
    // Serve static files
    app.use(express.static(DIST_DIR));
    // SPA fallback
    app.get('/*splat', (req, res) => {
        res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
    return new Promise((resolve) => {
        const server = app.listen(PORT, () => resolve(server));
    });
}

async function prerender() {
    console.log('Starting local server for prerendering...');
    const server = await startServer();

    console.log('Launching Puppeteer...');
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });
    const page = await browser.newPage();
    
    // Optional: optimize page load for prerendering
    await page.setRequestInterception(true);
    page.on('request', (req) => {
        const resourceType = req.resourceType();
        if (resourceType === 'image' || resourceType === 'media' || resourceType === 'font') {
            req.abort();
        } else {
            req.continue();
        }
    });

    for (const route of routes) {
        console.log(`Prerendering ${route}...`);
        const url = `http://localhost:${PORT}${route}`;
        await page.goto(url, { waitUntil: 'networkidle2' });
        
        // Wait a tiny bit extra for React components to mount if needed
        await new Promise(r => setTimeout(r, 500));
        
        const html = await page.content();
        
        // Determine file path
        let filePath = path.join(DIST_DIR, route);
        if (!route.endsWith('.html')) {
            if (!fs.existsSync(filePath)) {
                fs.mkdirSync(filePath, { recursive: true });
            }
            filePath = path.join(filePath, 'index.html');
        } else {
            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        }
        
        fs.writeFileSync(filePath, html);
    }

    console.log('Closing browser and server...');
    await browser.close();
    server.close();
    console.log('Prerendering complete!');
}

prerender().catch((err) => {
    console.error('Prerendering failed:', err);
    process.exit(1);
});
