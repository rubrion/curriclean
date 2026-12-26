// App Store creative assets of CurriClean (iOS 27+, optional): product page header
// (3840×1646) and search results art (3840×2560), PNG without alpha, from the
// real screenshots in store/ios/ (take those first). Run from a folder with
// Playwright installed:
//   node ../curriclean/curriclean-app/scripts/store-creative.mjs   # e.g. from the estudapo repo
// Safe areas (Apple Help → Creative assets specifications): header 1646×661 at
// (1097, 493), search 2168×1030 at (836, 765). Anything outside may be cropped.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const png = (p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`;

const mark = `<img src="${png(at('../../web-client/public/brand/curriclean-mark-tight.png'))}">`;
const T = {
  fonts: 'family=Geist:wght@600;700', body: 'Geist, sans-serif', display: 'Geist, sans-serif', weight: 700, tracking: '-.045em',
  ink: '#1c1917', background: 'radial-gradient(90% 100% at 50% 20%, #ffffff 0%, rgba(255,255,255,0) 60%), linear-gradient(160deg, #fbf4ea 0%, #f2ddd3 100%)',
  shadow: 'rgba(90,30,20,.3)', pill: ['#c4242a', '#ffffff'], mark, name: 'CurriClean', header: [300, 215], search: [250, 185],
};

const JOBS = [
  { dir: at('../store/ios'), prefix: 'en-', shots: ['en-iphone-63-1-dashboard', 'en-iphone-63-2-match', 'en-iphone-63-3-board', 'en-iphone-63-4-list'],
    copy: { header: 'Know how well your CV fits each job', search: 'A match score for every job and tips for your CV', pill: 'Every application on one board' } },
  { dir: at('../store/ios'), prefix: 'pt-', shots: ['pt-iphone-63-1-dashboard', 'pt-iphone-63-2-match', 'pt-iphone-63-3-board', 'pt-iphone-63-4-list'],
    copy: { header: 'Saiba quanto seu currículo combina com a vaga', search: 'Nota de compatibilidade e dicas para o currículo', pill: 'Todas as candidaturas num quadro' } },
];

// ── drawing: same layout in every Rubrion app ──
const req = createRequire(join(process.cwd(), 'noop.js'));
let pw;
for (const m of ['playwright', '@playwright/test']) { try { pw = req(m); break; } catch {} }
if (!pw) { console.error('playwright not found from', process.cwd()); process.exit(1); }

const css = `
@import url('https://fonts.googleapis.com/css2?${T.fonts}&display=swap');
*{margin:0;box-sizing:border-box}
body{width:var(--w);height:var(--h);overflow:hidden;position:relative;font-family:${T.body};color:${T.ink};background:${T.background}}
.phone{position:absolute;border-radius:9%/4.2%;background:#14161a;padding:1.6%;box-shadow:0 60px 140px ${T.shadow}}
.phone img{display:block;width:100%;border-radius:7.6%/3.5%}
.brand{position:absolute;display:flex;flex-direction:column;justify-content:center}
.row{display:flex;align-items:center}
.row svg,.row img{display:block;height:100%;width:auto}
.name{font-family:${T.display};font-weight:${T.weight};letter-spacing:${T.tracking};line-height:1;white-space:nowrap}
.tag{font-weight:600;line-height:1.16;text-wrap:balance}
.pill{display:inline-block;background:${T.pill[0]};color:${T.pill[1]};font-weight:700;border-radius:999px;white-space:nowrap}
`;
const phone = (src, x, y, w, rot, z = 1) =>
  `<div class="phone" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);z-index:${z}"><img src="${src}"></div>`;
const logo = (h, size, gap) =>
  `<div class="row" style="gap:${gap}px"><div style="height:${h}px">${T.mark}</div>${T.name ? `<div class="name" style="font-size:${size}px">${T.name}</div>` : ''}</div>`;

// Header: the brand centered in the safe area, phones only outside it.
const header = (c, s) => `<!doctype html><html><head><style>${css}</style></head><body style="--w:3840px;--h:1646px">
  ${phone(s[1], 110, 380, 560, -10)}${phone(s[0], 540, 230, 590, -4, 2)}
  ${phone(s[2], 2710, 230, 590, 4, 2)}${phone(s[3], 3170, 380, 560, 10)}
  <div class="brand" style="left:1197px;top:493px;width:1446px;height:661px;gap:34px;align-items:center;text-align:center">
    ${logo(T.header[0], T.header[1], 44)}
    <div class="tag" style="font-size:80px">${c.header}</div>
    <div class="pill" style="font-size:50px;padding:14px 44px">${c.pill}</div>
  </div></body></html>`;

// Search results: text on the left, two phones on the right, all inside the safe area.
const search = (c, s) => `<!doctype html><html><head><style>${css}</style></head><body style="--w:3840px;--h:2560px">
  ${phone(s[3], 3210, 300, 680, 12)}${phone(s[2], -130, 1480, 760, -12)}
  <div class="brand" style="left:836px;top:765px;width:1240px;height:1030px;gap:42px;align-items:flex-start">
    ${logo(T.search[0], T.search[1], 36)}
    <div class="tag" style="font-size:92px">${c.search}</div>
    <div class="pill" style="font-size:54px;padding:16px 48px">${c.pill}</div>
  </div>
  ${phone(s[0], 2140, 800, 415, -3, 2)}${phone(s[1], 2565, 815, 405, 4, 2)}</body></html>`;

const browser = await pw.chromium.launch();
await Promise.all(JOBS.map(async ({ dir, prefix, copy, shots }) => {
  const s = shots.map((n) => png(join(dir, `${n}.png`)));
  for (const [name, html, width, height] of [['cabecalho', header, 3840, 1646], ['busca', search, 3840, 2560]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent(html(copy, s), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const path = join(dir, `${prefix}${name}-${width}x${height}.png`);
    await page.screenshot({ path, type: 'png' });
    console.log('wrote', path);
    await page.close();
  }
}));
await browser.close();
