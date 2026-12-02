import fs from 'node:fs';
import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Users\\cloud\\AppData\\Local\\ms-playwright\\chromium-1254\\chrome-win64\\chrome.exe';

async function run() {
  const slater = await (await fetch('https://assets.slater.app/slater/20164/60900.js?v=567206')).text();
  fs.writeFileSync('clone-workspace/era-residence/02-extraction/era-app.js', slater);
  console.log('era-app.js bytes:', slater.length);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('https://www.era-residence.com/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(5500);

  const cssDump = await page.evaluate(() => {
    const medias = [];
    const htmlRules = [];
    const keyRules = [];
    const keyframes = [];
    for (const sh of Array.from(document.styleSheets)) {
      let rules;
      try { rules = Array.from(sh.cssRules || []); } catch { continue; }
      for (const r of rules) {
        if (r.type === CSSRule.MEDIA_RULE) {
          medias.push({ cond: r.conditionText, count: r.cssRules?.length || 0, sample: Array.from(r.cssRules || []).slice(0, 6).map(x => x.cssText.slice(0, 200)) });
        } else if (r.type === CSSRule.KEYFRAMES_RULE) {
          keyframes.push(r.cssText);
        } else if (r.selectorText) {
          if (/^(html|body|:root)$/.test(r.selectorText.trim())) htmlRules.push(r.cssText);
          if (/(\.arch|\.preloader|\.pin_dot|\.floating-tip|\.btn|\.button|\.modal|\.cookies|\.footer|\.loc-w|\.h1|\.h2|\.h3|\.h4|\.h5|\.p1|\.l1|\.a1|\.a2|\.c1|\.nav|\.menu|\.chips|\.amen)/.test(r.selectorText)) {
            keyRules.push(r.cssText.slice(0, 400));
          }
        }
      }
    }
    return { medias, htmlRules, keyframes, keyRules: keyRules.slice(0, 140), rootFontSize: getComputedStyle(document.documentElement).fontSize };
  });
  fs.writeFileSync('clone-workspace/era-residence/02-extraction/cssom-summary.json', JSON.stringify(cssDump, null, 2));
  console.log('rootFontSize @1440:', cssDump.rootFontSize);
  console.log('media count:', cssDump.medias.length);

  await page.screenshot({ path: 'clone-workspace/era-residence/01-recon/screenshots/home--1440-hero.png' });
  const scrollH = await page.evaluate(() => document.body.scrollHeight);
  const marks = [0.06, 0.12, 0.18, 0.30, 0.42, 0.48, 0.56, 0.68, 0.78, 0.88, 0.96];
  for (let i = 0; i < marks.length; i++) {
    await page.evaluate(y => window.scrollTo(0, y), Math.round(scrollH * marks[i]));
    await page.waitForTimeout(700);
    await page.screenshot({ path: `clone-workspace/era-residence/01-recon/screenshots/home--sec-${i + 1}.png` });
  }

  await page.goto('https://www.era-residence.com/apartments', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(4500);
  await page.screenshot({ path: 'clone-workspace/era-residence/01-recon/screenshots/apartments--1440.png' });

  await page.goto('https://www.era-residence.com/contact', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(4500);
  await page.screenshot({ path: 'clone-workspace/era-residence/01-recon/screenshots/contact--1440.png' });

  await browser.close();
  console.log('SECTION_CAPTURES_DONE');
}

run().catch(e => { console.error(e); process.exit(1); });
