import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Users\\cloud\\AppData\\Local\\ms-playwright\\chromium-1254\\chrome-win64\\chrome.exe';
const DIST_DIR = path.resolve('dist');
const ASSERTIONS_PATH = path.resolve('clone-workspace/era-residence/03-design-spec/assertions.json');
const ASSERT_SCRIPT = 'C:\\Users\\cloud\\.agents\\skills\\clone-app-pat-pro\\scripts\\assert-styles.mjs';

const cycleNum = process.argv.includes('--cycle')
  ? process.argv[process.argv.indexOf('--cycle') + 1]
  : '1';

const QA_DIR = path.resolve(`clone-workspace/era-residence/06-qa/cycle-${cycleNum}`);
fs.mkdirSync(path.join(QA_DIR, 'screenshots'), { recursive: true });
fs.mkdirSync(path.join(QA_DIR, 'fragments'), { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json'
};

function startStaticServer(port = 4173) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      let filePath = path.join(DIST_DIR, rel);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

async function run() {
  const server = await startStaticServer(4173);
  const baseUrl = 'http://127.0.0.1:4173';
  const assertions = JSON.parse(fs.readFileSync(ASSERTIONS_PATH, 'utf8'));
  const selectors = Array.from(new Set(assertions.map(a => a.selector)));

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });

  const consoleErrors = [];
  const failedRequests = [];
  const interactiveReport = {};

  try {
    // 1. Computed Style Read (Deterministic reduced-motion @ 1920x1080)
    const qaCtx = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      reducedMotion: 'reduce'
    });
    const page = await qaCtx.newPage();
    page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('pageerror', err => consoleErrors.push(err.message));
    page.on('response', res => { if (res.status() >= 400 && !res.url().includes('fonts.')) failedRequests.push(`${res.status()} ${res.url()}`); });

    await page.goto(baseUrl + '/', { waitUntil: 'networkidle', timeout: 30000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images).map(i => i.complete ? 0 : i.decode().catch(() => 0)));
    });
    await page.addStyleTag({ content: '* { transition: none !important; animation: none !important; }' });

    // Capture resting computed styles (opening modal temporarily for .modal_cta_c, keeping preloader style readable)
    const cloneStyles = await page.evaluate((sels) => {
      const out = {};
      const preloader = document.querySelector('[data-preloader]');
      const modal = document.querySelector('[data-modal-cta]');

      for (const sel of sels) {
        if (sel === '.modal_cta_c' && modal) {
          modal.classList.add('is-open');
        }
        const el = document.querySelector(sel);
        if (!el) {
          out[sel] = null;
          continue;
        }
        const cs = getComputedStyle(el);
        out[sel] = {
          fontSize: cs.fontSize,
          fontWeight: cs.fontWeight,
          lineHeight: cs.lineHeight,
          letterSpacing: cs.letterSpacing,
          textTransform: cs.textTransform,
          color: cs.color,
          backgroundColor: cs.backgroundColor,
          backgroundImage: cs.backgroundImage,
          borderTopLeftRadius: cs.borderTopLeftRadius,
          borderRadius: cs.borderRadius,
          paddingTop: cs.paddingTop,
          height: cs.height,
          position: cs.position,
          cursor: cs.cursor
        };
        if (sel === '.modal_cta_c' && modal) {
          modal.classList.remove('is-open');
        }
      }
      if (preloader) preloader.style.display = 'none';
      return out;
    }, selectors);

    fs.writeFileSync(path.join(QA_DIR, 'clone-styles.json'), JSON.stringify(cloneStyles, null, 2));

    // Visual reference screenshots across desktop (1920, 1440), tablet (768), mobile (375)
    await page.screenshot({ path: path.join(QA_DIR, 'screenshots/home--desktop-fold.png') });
    await page.screenshot({ path: path.join(QA_DIR, 'screenshots/home--desktop.png'), fullPage: true });
    await qaCtx.close();

    // 1440x900 desktop fold & sections
    const ctx1440 = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const p1440 = await ctx1440.newPage();
    await p1440.goto(baseUrl + '/', { waitUntil: 'networkidle' });
    await p1440.evaluate(() => document.fonts.ready);
    await p1440.screenshot({ path: path.join(QA_DIR, 'screenshots/home--1440-hero.png') });
    await p1440.locator('.aerial-section').scrollIntoViewIfNeeded();
    await p1440.waitForTimeout(300);
    await p1440.screenshot({ path: path.join(QA_DIR, 'screenshots/home--1440-aerial.png') });
    await p1440.locator('.site-footer').scrollIntoViewIfNeeded();
    await p1440.waitForTimeout(300);
    await p1440.screenshot({ path: path.join(QA_DIR, 'screenshots/home--1440-footer.png') });

    await p1440.goto(baseUrl + '/properties.html', { waitUntil: 'networkidle' });
    await p1440.evaluate(() => document.fonts.ready);
    await p1440.screenshot({ path: path.join(QA_DIR, 'screenshots/properties--1440.png') });

    await p1440.goto(baseUrl + '/contact.html', { waitUntil: 'networkidle' });
    await p1440.evaluate(() => document.fonts.ready);
    await p1440.screenshot({ path: path.join(QA_DIR, 'screenshots/contact--1440.png') });
    await ctx1440.close();

    // Tablet & Mobile overflow + screenshots
    for (const [vpName, vp] of [['tablet', { width: 768, height: 1024 }], ['mobile', { width: 375, height: 667 }]]) {
      const ctx = await browser.newContext({ viewport: vp, reducedMotion: 'reduce' });
      const pg = await ctx.newPage();
      await pg.goto(baseUrl + '/', { waitUntil: 'networkidle' });
      await pg.evaluate(() => document.fonts.ready);
      const ov = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
      interactiveReport[`overflow_${vpName}`] = ov.sw <= ov.iw ? 'pass' : `fail (${ov.sw} > ${ov.iw})`;
      await pg.screenshot({ path: path.join(QA_DIR, `screenshots/home--${vpName}-fold.png`) });
      await pg.screenshot({ path: path.join(QA_DIR, `screenshots/home--${vpName}.png`), fullPage: true });
      await ctx.close();
    }

    // 2. Full Interactive Test Suite (motion enabled!)
    const ixCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const ixPage = await ixCtx.newPage();
    ixPage.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    ixPage.on('pageerror', err => consoleErrors.push(err.message));

    await ixPage.goto(baseUrl + '/', { waitUntil: 'networkidle' });
    // Capture live boot preloader mid-way then wait for completion
    await ixPage.waitForTimeout(350);
    await ixPage.screenshot({ path: path.join(QA_DIR, 'screenshots/home--preloader-live.png') });
    await ixPage.waitForFunction(() => {
      const p = document.querySelector('[data-preloader]');
      return !p || p.classList.contains('is-done');
    }, { timeout: 10000 });
    interactiveReport.preloader = 'pass';

    // Dismiss cookie banner
    await ixPage.locator('[data-cookies-btn="accepted"]').click();
    interactiveReport.cookies = (await ixPage.locator('[data-cookies]').evaluate(el => el.classList.contains('is-hidden'))) ? 'pass' : 'fail';

    // Hero Night Mode toggle
    await ixPage.locator('[data-hero-mode="night"]').click();
    await ixPage.waitForTimeout(900);
    await ixPage.screenshot({ path: path.join(QA_DIR, 'screenshots/home--1440-hero-night.png') });
    interactiveReport.hero_night = (await ixPage.locator('[data-hero]').evaluate(el => el.classList.contains('is-night'))) ? 'pass' : 'fail';

    // Hero Hotspot Pin
    await ixPage.locator('[data-pin-wrap] [data-pin-btn]').first().click();
    interactiveReport.hero_pin = (await ixPage.locator('[data-pin-wrap]').first().evaluate(el => el.classList.contains('is-open'))) ? 'pass' : 'fail';

    // Value Carousel
    await ixPage.locator('[data-vc-next-btn]').click();
    interactiveReport.value_carousel = (await ixPage.locator('[data-vc-cur]').textContent()) === '2' ? 'pass' : 'fail';

    // Aerial Drag Pan + Site Pin
    const aerialVp = ixPage.locator('[data-aerial-viewport]');
    await aerialVp.scrollIntoViewIfNeeded();
    const box = await aerialVp.boundingBox();
    const beforeT = await ixPage.locator('[data-aerial-canvas]').evaluate(el => el.style.transform);
    await ixPage.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await ixPage.mouse.down();
    await ixPage.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.5, { steps: 6 });
    await ixPage.mouse.up();
    const afterT = await ixPage.locator('[data-aerial-canvas]').evaluate(el => el.style.transform);
    interactiveReport.aerial_drag = afterT && afterT !== beforeT ? 'pass' : 'fail';

    await ixPage.locator('[data-aerial-pin] [data-pin-btn]').first().click();
    interactiveReport.aerial_pin = (await ixPage.locator('[data-aerial-pin]').first().evaluate(el => el.classList.contains('is-open'))) ? 'pass' : 'fail';

    // Typology Carousel
    await ixPage.locator('[data-ty-next-btn]').click();
    interactiveReport.typology_carousel = (await ixPage.locator('[data-ty-cur]').textContent()) === '2' ? 'pass' : 'fail';

    // Amenities tabs
    await ixPage.locator('[data-amen-idx="2"]').click();
    interactiveReport.amenities_tab = (await ixPage.locator('[data-amen-title]').textContent()).includes('UPVC') ? 'pass' : 'fail';

    // Space Gallery
    await ixPage.locator('[data-sg-next]').click();
    interactiveReport.space_gallery = (await ixPage.locator('[data-sg-cur]').textContent()) === '2' ? 'pass' : 'fail';

    // Accordion
    const secondAcc = ixPage.locator('[data-accordion-item]').nth(1);
    await secondAcc.click();
    interactiveReport.accordion = (await secondAcc.evaluate(el => el.classList.contains('is-open'))) ? 'pass' : 'fail';

    // Book a call modal
    await ixPage.locator('[data-modal-cta-open]').first().click();
    interactiveReport.book_modal = (await ixPage.locator('[data-modal-cta]').evaluate(el => el.classList.contains('is-open'))) ? 'pass' : 'fail';
    await ixPage.keyboard.press('Escape');

    // Properties filters
    await ixPage.goto(baseUrl + '/properties.html', { waitUntil: 'networkidle' });
    const totalCount = await ixPage.locator('[data-props-count]').textContent();
    await ixPage.locator('[data-filter-type]').selectOption('house');
    const houseCount = await ixPage.locator('[data-props-count]').textContent();
    interactiveReport.properties_filter = (totalCount === '15' && houseCount === '1') ? 'pass' : `fail (${totalCount} -> ${houseCount})`;

    // Contact map interactive chip
    await ixPage.goto(baseUrl + '/contact.html', { waitUntil: 'networkidle' });
    await ixPage.locator('[data-map-zone]').first().click();
    interactiveReport.contact_map = (await ixPage.locator('[data-map-detail]').textContent()).includes('Mawlai') ? 'pass' : 'fail';

    await ixCtx.close();
  } finally {
    await browser.close();
    server.close();
  }

  interactiveReport.console_errors = consoleErrors;
  interactiveReport.failed_requests = failedRequests;

  fs.writeFileSync(path.join(QA_DIR, 'interactive-report.json'), JSON.stringify(interactiveReport, null, 2));
  console.log('INTERACTIVE REPORT:', JSON.stringify(interactiveReport, null, 2));

  // Run official assert-styles.mjs gate
  try {
    const out = execFileSync('node', [
      ASSERT_SCRIPT,
      '--assertions', ASSERTIONS_PATH,
      '--clone-styles', path.join(QA_DIR, 'clone-styles.json'),
      '--out', path.join(QA_DIR, 'metrics.json')
    ], { encoding: 'utf8' });
    console.log(out.trim());
  } catch (err) {
    console.log(err.stdout || err.message);
    process.exitCode = 1;
  }
}

run().catch(e => { console.error(e); process.exit(1); });
