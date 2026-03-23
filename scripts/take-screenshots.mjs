import puppeteer from 'puppeteer';
import { mkdir } from 'fs/promises';

const BASE = 'https://top-tzipuim.vercel.app';
const OUT = 'public/screenshots';

const pages = [
  { name: 'homepage-hero', url: '/', w: 1400, h: 900 },
  { name: 'homepage-categories', url: '/', w: 1400, h: 900, scroll: 900 },
  { name: 'products-catalog', url: '/products', w: 1400, h: 900 },
  { name: 'admin-dashboard', url: '/admin', w: 1400, h: 900 },
  { name: 'admin-homepage-builder', url: '/admin/homepage', w: 1400, h: 900 },
  { name: 'admin-products', url: '/admin/products', w: 1400, h: 900 },
  { name: 'admin-orders', url: '/admin/orders', w: 1400, h: 900 },
  { name: 'admin-design', url: '/admin/design', w: 1400, h: 900 },
];

async function run() {
  await mkdir(OUT, { recursive: true });

  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });

  // Login first
  const loginPage = await browser.newPage();
  await loginPage.setViewport({ width: 1400, height: 900 });
  await loginPage.goto(`${BASE}/admin/login`, { waitUntil: 'networkidle2', timeout: 30000 });

  // Fill login form
  await loginPage.waitForSelector('input[type="email"]', { timeout: 10000 });
  await loginPage.type('input[type="email"]', 'admin@topcipuyim.co.il');
  await loginPage.type('input[type="password"]', 'admin123');
  await loginPage.click('button[type="submit"]');
  await loginPage.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 3000));

  // Get cookies for auth
  const cookies = await loginPage.cookies();
  await loginPage.close();

  for (const p of pages) {
    console.log(`Capturing ${p.name}...`);
    const page = await browser.newPage();
    await page.setCookie(...cookies);
    await page.setViewport({ width: p.w, height: p.h });

    try {
      await page.goto(`${BASE}${p.url}`, { waitUntil: 'networkidle2', timeout: 30000 });
      await new Promise(r => setTimeout(r, 2000));

      if (p.scroll) {
        await page.evaluate((y) => window.scrollTo(0, y), p.scroll);
        await new Promise(r => setTimeout(r, 1000));
      }

      await page.screenshot({ path: `${OUT}/${p.name}.png`, type: 'png' });
      console.log(`  -> ${OUT}/${p.name}.png`);
    } catch (e) {
      console.error(`  Error on ${p.name}:`, e.message);
    }

    await page.close();
  }

  await browser.close();
  console.log('Done!');
}

run().catch(console.error);
