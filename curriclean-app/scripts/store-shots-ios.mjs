// App Store screenshots of CurriClean: iPhone 6.3" (1206×2622), iPhone 6.9" (1320×2868)
// and iPad 13" (2064×2752), RGB, with the user agent of the store app (purchases hidden).
// From production, signed in as the store-review account (only reads). Run from a
// folder with Playwright installed, REVIEW_EMAIL and REVIEW_PASS in the environment:
//   node <repo>/curriclean-app/scripts/store-shots-ios.mjs
// One device at a time: Cloudflare answers 1015 (rate limit) to parallel ones.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const req = createRequire(join(process.cwd(), 'noop.js'));
let pw;
for (const m of ['playwright', '@playwright/test']) { try { pw = req(m); break; } catch {} }
if (!pw) { console.error('playwright not found from', process.cwd()); process.exit(1); }

const OUT = process.env.OUT ?? fileURLToPath(new URL('../store/ios', import.meta.url));
mkdirSync(OUT, { recursive: true });
const safari = (os) => `Mozilla/5.0 (${os} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 CurriCleanApp`;
const IPHONE = safari('iPhone; CPU iPhone OS 18_5');
const DEVICES = {
  'iphone-63': { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, userAgent: IPHONE },
  'iphone-69': { viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, userAgent: IPHONE },
  'ipad-13': { viewport: { width: 1032, height: 1376 }, deviceScaleFactor: 2, userAgent: safari('iPad; CPU OS 18_5') },
};
const browser = await pw.chromium.launch();
const open = (device, lang, extra = {}) =>
  browser.newContext({ ...DEVICES[device], isMobile: true, hasTouch: true, locale: lang === 'pt' ? 'pt-BR' : 'en-US', timezoneId: 'America/Sao_Paulo', ...extra });
const settle = async (page, ms = 1500) => {
  await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(ms);
};
const { REVIEW_EMAIL, REVIEW_PASS } = process.env;
if (!REVIEW_EMAIL || !REVIEW_PASS) { console.error('set REVIEW_EMAIL and REVIEW_PASS (see store/app-store-connect.md, section 9)'); process.exit(1); }

const BASE = 'https://curriclean.com';
// the demo application with a fit analysis ("Northwind Freight")
const MATCH = process.env.MATCH ?? '/applications/3fb83e49-6262-4485-b380-ea6319675d2b';
const first = await open('iphone-63', 'en');
const p0 = await first.newPage();
await p0.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
await p0.fill('#email', REVIEW_EMAIL);
await p0.fill('#password', REVIEW_PASS);
await p0.click('button[type=submit]');
await p0.waitForURL('**/dashboard', { timeout: 20000 });
const state = await first.storageState();
await first.close();

for (const lang of ['en', 'pt']) for (const device of Object.keys(DEVICES)) {
  const cookies = [...state.cookies.filter((c) => c.name !== 'locale' && c.name !== 'lang'),
    ...['locale', 'lang'].map((name) => ({ name, value: lang, domain: 'curriclean.com', path: '/', expires: -1, httpOnly: false, secure: true, sameSite: 'Lax' }))];
  const context = await open(device, lang, { storageState: { ...state, cookies } });
  const page = await context.newPage();
  const shot = async (n, name, path, act) => {
    await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await settle(page, 1800);
    if (/Error 1015/.test(await page.evaluate(() => document.body.innerText))) throw new Error(`rate limited at ${lang} ${device} ${name}: wait a minute and run again`);
    await act?.();
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(OUT, `${lang}-${device}-${n}-${name}.png`) });
  };
  await shot(1, 'dashboard', '/dashboard');
  await shot(2, 'match', MATCH, () => device !== 'ipad-13' && page.evaluate(() => {
    const e = [...document.querySelectorAll('*')].find((x) => /^(out of|of|de) 100$/.test(x.textContent.trim()) && !x.children.length);
    if (e) scrollTo(0, scrollY + e.getBoundingClientRect().top - 230);
  }));
  await shot(3, 'board', '/applications?view=board');
  await shot(4, 'list', '/applications');
  await context.close();
  await new Promise((r) => setTimeout(r, 4000));
}
await browser.close();
