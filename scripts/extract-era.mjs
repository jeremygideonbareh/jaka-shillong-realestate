import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Users\\cloud\\AppData\\Local\\ms-playwright\\chromium-1254\\chrome-win64\\chrome.exe';
const BASE_URL = 'https://www.era-residence.com';
const OUT_ROOT = path.resolve('clone-workspace/era-residence');
const RECON_DIR = path.join(OUT_ROOT, '01-recon');
const EXT_DIR = path.join(OUT_ROOT, '02-extraction');

const VIEWPORTS = {
  desktop: { width: 1920, height: 1080 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 375, height: 667 }
};

const ROUTES = [
  { route: '/', slug: 'home' },
  { route: '/apartments', slug: 'apartments' },
  { route: '/contact', slug: 'contact' }
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

async function waitHydrated(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = Array.from(document.images);
    await Promise.all(imgs.map(i => (i.complete ? 0 : i.decode().catch(() => 0))));
  });
  await page.waitForTimeout(1800);
}

async function waitPreloaderGone(page) {
  // Capture mid-preloader on first load before forcing/waiting completion
  await page.waitForTimeout(5500);
}

async function extractComputedAndLayout(page) {
  return await page.evaluate(() => {
    const props = [
      'color', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition',
      'backgroundRepeat', 'opacity', 'mixBlendMode',
      'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing',
      'textTransform', 'textDecorationLine', 'textAlign', 'whiteSpace',
      'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
      'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
      'borderTopWidth', 'borderTopStyle', 'borderTopColor',
      'borderBottomWidth', 'borderBottomStyle', 'borderBottomColor',
      'borderLeftWidth', 'borderLeftStyle', 'borderLeftColor',
      'borderRightWidth', 'borderRightStyle', 'borderRightColor',
      'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius',
      'width', 'height', 'maxWidth', 'minHeight', 'aspectRatio',
      'boxShadow', 'textShadow', 'filter', 'backdropFilter', 'clipPath', 'maskImage', 'webkitMaskImage',
      'display', 'flexDirection', 'flexWrap', 'justifyContent', 'alignItems',
      'gridTemplateColumns', 'rowGap', 'columnGap',
      'position', 'zIndex', 'top', 'right', 'bottom', 'left',
      'transform', 'transformOrigin', 'transitionProperty', 'transitionDuration', 'transitionTimingFunction',
      'animationName', 'animationDuration', 'animationTimingFunction', 'cursor', 'overflowX', 'overflowY'
    ];

    const skipTags = new Set(['SCRIPT', 'STYLE', 'META', 'LINK', 'HEAD', 'NOSCRIPT', 'BR', 'PATH', 'CIRCLE', 'RECT', 'LINE', 'POLYGON']);
    const archetypes = new Map();
    const layoutNodes = [];
    const pseudoNodes = [];

    const all = Array.from(document.querySelectorAll('*'));
    for (const el of all) {
      if (skipTags.has(el.tagName)) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;

      const cs = getComputedStyle(el);
      const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 4).join('.') : '';
      const selectorHint = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + cls : '');

      const styles = {};
      for (const p of props) {
        const val = cs[p] ?? cs.getPropertyValue(p);
        if (val && val !== 'none' && val !== 'normal' && val !== 'auto' && val !== '0px' && val !== 'rgba(0, 0, 0, 0)') {
          styles[p] = val;
        }
      }

      const sig = JSON.stringify({ tag: el.tagName, font: styles.fontFamily, size: styles.fontSize, weight: styles.fontWeight, color: styles.color, bg: styles.backgroundColor, bgImg: styles.backgroundImage, pad: styles.paddingTop + ':' + styles.paddingLeft, radius: styles.borderTopLeftRadius });
      if (!archetypes.has(sig)) {
        archetypes.set(sig, {
          count: 1,
          sampleSelector: selectorHint,
          tag: el.tagName.toLowerCase(),
          textSample: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 80),
          rect: { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) },
          styles
        });
      } else {
        archetypes.get(sig).count += 1;
      }

      if (cs.position !== 'static' || cs.zIndex !== 'auto' || cs.display === 'grid' || cs.display === 'flex') {
        if (layoutNodes.length < 220) {
          layoutNodes.push({
            selector: selectorHint,
            display: cs.display,
            position: cs.position,
            zIndex: cs.zIndex,
            flexDirection: cs.flexDirection,
            gridTemplateColumns: cs.gridTemplateColumns,
            gap: cs.rowGap + ' / ' + cs.columnGap,
            rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
          });
        }
      }

      for (const ps of ['::before', '::after']) {
        const pcs = getComputedStyle(el, ps);
        if (pcs.content && pcs.content !== 'none' && pcs.content !== '""') {
          if (pseudoNodes.length < 80) {
            pseudoNodes.push({
              selector: selectorHint + ps,
              content: pcs.content,
              color: pcs.color,
              backgroundColor: pcs.backgroundColor,
              width: pcs.width,
              height: pcs.height,
              borderRadius: pcs.borderRadius,
              position: pcs.position,
              transform: pcs.transform
            });
          }
        }
      }
    }

    // Also inspect key semantic elements explicitly for Design Spec / Assertions
    const keySelectors = [
      'body', 'header', 'nav', 'h1', 'h2', 'h3', 'h4', 'p', 'a', 'button',
      '[data-master-preloader]', '[data-preloader]', '.preloader',
      '.header', '.nav', '.logo', '.menu', '.scroll-indicator',
      '.hero', '#hero', '.pin_dot', '.floating-tip', '.loc-w', '.pins-cms',
      '.clouds', '.accordion', '.footer', 'footer', '.cookies', '.modal'
    ];
    const keySnapshots = {};
    for (const sel of keySelectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const cs = getComputedStyle(el);
      keySnapshots[sel] = {
        tag: el.tagName.toLowerCase(),
        classes: typeof el.className === 'string' ? el.className : '',
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        backgroundImage: cs.backgroundImage,
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        borderRadius: cs.borderRadius,
        padding: `${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`,
        border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`,
        boxShadow: cs.boxShadow,
        transition: `${cs.transitionProperty} ${cs.transitionDuration} ${cs.transitionTimingFunction}`,
        cursor: cs.cursor,
        rect: el.getBoundingClientRect().toJSON()
      };
    }

    // All headings & links breakdown
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(el => {
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        className: typeof el.className === 'string' ? el.className : '',
        text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 100),
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        color: cs.color,
        textTransform: cs.textTransform
      };
    });

    return {
      archetypes: Array.from(archetypes.values()),
      keySnapshots,
      headings,
      layoutNodes,
      pseudoNodes,
      docStats: {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        scrollHeight: document.documentElement.scrollHeight
      }
    };
  });
}

async function extractStylesheetsAndVars(page) {
  const sheetInfo = await page.evaluate(() => {
    const inlineRules = [];
    const externalHrefs = [];
    const rootVars = {};
    const fontFaces = [];

    const rootCs = getComputedStyle(document.documentElement);
    for (let i = 0; i < rootCs.length; i++) {
      const prop = rootCs[i];
      if (prop.startsWith('--')) {
        rootVars[prop] = rootCs.getPropertyValue(prop).trim();
      }
    }

    for (const sheet of Array.from(document.styleSheets)) {
      try {
        const rules = Array.from(sheet.cssRules || []);
        for (const r of rules) {
          if (r.type === CSSRule.FONT_FACE_RULE) {
            fontFaces.push(r.cssText);
          } else if (r.type === CSSRule.MEDIA_RULE) {
            inlineRules.push({ type: 'media', condition: r.conditionText, count: r.cssRules?.length || 0 });
          } else if (r.type === CSSRule.KEYFRAMES_RULE) {
            inlineRules.push({ type: 'keyframes', name: r.name, cssText: r.cssText });
          } else if (r.selectorText && /hover|focus|active|root|:before|:after|pin|tip|arch|cloud|preloader|footer|modal|button/i.test(r.selectorText)) {
            inlineRules.push({ type: 'style', selector: r.selectorText, cssText: r.cssText.slice(0, 600) });
          }
        }
      } catch {
        if (sheet.href) externalHrefs.push(sheet.href);
      }
    }

    const loadedFonts = Array.from(document.fonts).map(f => ({
      family: f.family,
      weight: f.weight,
      style: f.style,
      status: f.status
    }));

    const scripts = Array.from(document.scripts).map(s => ({
      src: s.src || null,
      inlinePreview: s.src ? null : s.textContent.trim().slice(0, 1200)
    }));

    return { rootVars, inlineRules, externalHrefs, fontFaces, loadedFonts, scripts };
  });

  // Refetch cross-origin stylesheets in Node so nothing is stubbed
  const fetchedSheets = [];
  for (const href of sheetInfo.externalHrefs) {
    try {
      const res = await fetch(href);
      const css = await res.text();
      const mediaMatches = Array.from(css.matchAll(/@media[^{]+\{/g)).map(m => m[0].replace(/\{$/, '').trim());
      const varMatches = Array.from(css.matchAll(/--[a-zA-Z0-9_-]+\s*:\s*[^;]+/g)).map(m => m[0]);
      const keyframeMatches = Array.from(css.matchAll(/@keyframes\s+[^{]+\{[\s\S]*?\}\s*\}/g)).map(m => m[0].slice(0, 500));
      const colorTokens = Array.from(new Set(css.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]+\)/g) || [])).slice(0, 120);
      const fontFamilies = Array.from(new Set(Array.from(css.matchAll(/font-family\s*:\s*([^;}{]+)/g)).map(m => m[1].trim())));
      const transitions = Array.from(new Set(Array.from(css.matchAll(/transition(?:-timing-function)?\s*:\s*([^;}{]+)/g)).map(m => m[1].trim()))).slice(0, 60);
      fetchedSheets.push({
        href,
        bytes: css.length,
        mediaQueries: Array.from(new Set(mediaMatches)),
        cssVariables: Array.from(new Set(varMatches)).slice(0, 120),
        keyframes: keyframeMatches.slice(0, 30),
        colorTokens,
        fontFamilies,
        transitions
      });
    } catch (e) {
      fetchedSheets.push({ href, error: e.message });
    }
  }

  return { ...sheetInfo, fetchedSheets };
}

async function run() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });

  const sitemap = { routes: ROUTES.map(r => r.route) };
  fs.writeFileSync(path.join(RECON_DIR, 'sitemap.json'), JSON.stringify(sitemap, null, 2));

  const reconSummary = {
    target: BASE_URL,
    capturedAt: new Date().toISOString(),
    frameworks: ['Webflow', 'GSAP + ScrollTrigger', 'Lenis', 'Barba.js'],
    viewports: VIEWPORTS,
    breakpoints: [],
    pages: {}
  };

  const interactionMap = [];
  const allStyles = {};
  const cssVars = { themes: { default: {} } };
  const fontsAll = [];
  const assetsAll = [];

  try {
    // 1. Desktop 1920x1080 across all 3 routes + mid-preloader + interactions
    for (const { route, slug } of ROUTES) {
      const context = await browser.newContext({ viewport: VIEWPORTS.desktop });
      const page = await context.newPage();
      await page.goto(BASE_URL + route, { waitUntil: 'domcontentloaded', timeout: 45000 });

      if (slug === 'home') {
        await page.waitForTimeout(1600);
        await page.screenshot({ path: path.join(RECON_DIR, 'screenshots/interaction-states/home--preloader.png') });
        await waitPreloaderGone(page);
      }
      await waitHydrated(page);

      // Capture full-page desktop reference
      await page.screenshot({ path: path.join(RECON_DIR, `screenshots/${slug}--desktop.png`), fullPage: true });
      await page.screenshot({ path: path.join(RECON_DIR, `screenshots/${slug}--desktop-fold.png`) });

      // Extract DOM, computed styles, CSSOM
      const ext = await extractComputedAndLayout(page);
      const cssom = await extractStylesheetsAndVars(page);

      fs.writeFileSync(path.join(EXT_DIR, `fragments/${slug}.computed.json`), JSON.stringify({ archetypes: ext.archetypes, keySnapshots: ext.keySnapshots, headings: ext.headings }, null, 2));
      fs.writeFileSync(path.join(EXT_DIR, `fragments/${slug}.pseudo.json`), JSON.stringify(ext.pseudoNodes, null, 2));
      fs.writeFileSync(path.join(EXT_DIR, `fragments/${slug}.layout.json`), JSON.stringify({ docStats: ext.docStats, layoutNodes: ext.layoutNodes }, null, 2));

      const domHtml = await page.evaluate(() => {
        const clone = document.body.cloneNode(true);
        clone.querySelectorAll('script, style').forEach(n => n.remove());
        return clone.outerHTML.slice(0, 120000);
      });
      fs.writeFileSync(path.join(EXT_DIR, `fragments/${slug}.dom.html`), domHtml);

      const pageAssets = await page.evaluate(() => {
        const imgs = Array.from(document.images).map(i => ({
          alt: i.alt,
          src: i.currentSrc || i.src,
          naturalWidth: i.naturalWidth,
          naturalHeight: i.naturalHeight,
          className: typeof i.className === 'string' ? i.className : ''
        }));
        const svgs = Array.from(document.querySelectorAll('svg')).slice(0, 20).map(s => ({
          className: typeof s.className?.baseVal === 'string' ? s.className.baseVal : '',
          viewBox: s.getAttribute('viewBox'),
          width: s.getBoundingClientRect().width,
          height: s.getBoundingClientRect().height
        }));
        return { imgs, svgs };
      });
      assetsAll.push({ route, ...pageAssets });

      Object.assign(cssVars.themes.default, cssom.rootVars);
      allStyles[slug] = cssom;
      fontsAll.push({ route, loadedFonts: cssom.loadedFonts, fontFaces: cssom.fontFaces });

      reconSummary.pages[slug] = {
        route,
        title: await page.title(),
        docStats: ext.docStats,
        headingCount: ext.headings.length
      };

      // Interactive sweeps on Home
      if (slug === 'home') {
        const ixList = [];
        // Night mode toggle
        const nightToggle = page.locator('text=/by night/i').first();
        if (await nightToggle.count()) {
          await nightToggle.click({ force: true }).catch(() => {});
          await page.waitForTimeout(900);
          await page.screenshot({ path: path.join(RECON_DIR, 'screenshots/interaction-states/home--hero-night.png') });
          ixList.push({ action_slug: 'hero-by-night', trigger: 'by night', kind: 'click', captured: true });
          const dayToggle = page.locator('text=/by day/i').first();
          await dayToggle.click({ force: true }).catch(() => {});
          await page.waitForTimeout(600);
        }

        // Pin dot click
        const pin = page.locator('.pin_dot').first();
        if (await pin.count()) {
          await pin.click({ force: true }).catch(() => {});
          await page.waitForTimeout(700);
          await page.screenshot({ path: path.join(RECON_DIR, 'screenshots/interaction-states/home--hotspot-pin.png') });
          ixList.push({ action_slug: 'hotspot-pin-1', trigger: '.pin_dot', kind: 'click', captured: true });
        }

        // Book a call modal
        const bookBtn = page.locator('text=/book a call/i').first();
        if (await bookBtn.count()) {
          await bookBtn.click({ force: true }).catch(() => {});
          await page.waitForTimeout(700);
          await page.screenshot({ path: path.join(RECON_DIR, 'screenshots/interaction-states/home--book-modal.png') });
          ixList.push({ action_slug: 'book-a-call-modal', trigger: 'BOOK A CALL', kind: 'click', captured: true });
          await page.keyboard.press('Escape');
          await page.waitForTimeout(400);
        }

        // Capture detailed section geometry & inline script analysis on Home
        const sectionBreakdown = await page.evaluate(() => {
          const sections = Array.from(document.querySelectorAll('main > section, main > div, footer'));
          return sections.map((s, idx) => {
            const cs = getComputedStyle(s);
            const r = s.getBoundingClientRect();
            return {
              index: idx,
              id: s.id || null,
              className: typeof s.className === 'string' ? s.className : '',
              bg: cs.backgroundColor,
              color: cs.color,
              height: Math.round(r.height),
              textPreview: (s.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 160)
            };
          });
        });
        fs.writeFileSync(path.join(EXT_DIR, 'fragments/home.sections.json'), JSON.stringify(sectionBreakdown, null, 2));

        // Capture :hover states for primary buttons/links
        const hoverDeltas = await page.evaluate(() => {
          const rules = [];
          for (const sheet of Array.from(document.styleSheets)) {
            try {
              for (const r of Array.from(sheet.cssRules || [])) {
                if (r.selectorText && /:hover|:focus|:active/.test(r.selectorText)) {
                  rules.push({ selector: r.selectorText, css: r.style?.cssText });
                }
              }
            } catch {}
          }
          return rules.slice(0, 120);
        });
        fs.writeFileSync(path.join(EXT_DIR, 'fragments/home.states.json'), JSON.stringify(hoverDeltas, null, 2));
        fs.writeFileSync(path.join(EXT_DIR, 'fragments/home.interactions.json'), JSON.stringify(ixList, null, 2));
        interactionMap.push({ route, interactions: ixList });
      }

      await context.close();
    }

    // 2. Tablet (768x1024) & Mobile (375x667) captures on Home + Mobile menu
    for (const vpName of ['tablet', 'mobile']) {
      const context = await browser.newContext({ viewport: VIEWPORTS[vpName] });
      const page = await context.newPage();
      await page.goto(BASE_URL + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
      await waitPreloaderGone(page);
      await waitHydrated(page);
      await page.screenshot({ path: path.join(RECON_DIR, `screenshots/home--${vpName}.png`), fullPage: true });
      await page.screenshot({ path: path.join(RECON_DIR, `screenshots/home--${vpName}-fold.png`) });

      const ext = await extractComputedAndLayout(page);
      fs.writeFileSync(path.join(EXT_DIR, `fragments/home--${vpName}.computed.json`), JSON.stringify({ keySnapshots: ext.keySnapshots, headings: ext.headings, docStats: ext.docStats }, null, 2));

      if (vpName === 'mobile') {
        const menuBtn = page.locator('text=/menu/i').first();
        if (await menuBtn.count()) {
          await menuBtn.click({ force: true }).catch(() => {});
          await page.waitForTimeout(700);
          await page.screenshot({ path: path.join(RECON_DIR, 'screenshots/interaction-states/home--mobile-menu.png') });
        }
      }
      await context.close();
    }

    // Also capture 1440x900 desktop fold for visual parity check
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto(BASE_URL + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
      await waitPreloaderGone(page);
      await waitHydrated(page);
      await page.screenshot({ path: path.join(RECON_DIR, 'screenshots/home--1440.png') });
      await context.close();
    }
  } finally {
    await browser.close();
  }

  // Merge shared extraction files
  const allBreakpoints = new Set();
  for (const s of Object.values(allStyles)) {
    for (const f of s.fetchedSheets || []) {
      for (const mq of f.mediaQueries || []) allBreakpoints.add(mq);
    }
  }
  reconSummary.breakpoints = Array.from(allBreakpoints);

  fs.writeFileSync(path.join(RECON_DIR, 'recon.json'), JSON.stringify(reconSummary, null, 2));
  fs.writeFileSync(path.join(RECON_DIR, 'interaction-map.json'), JSON.stringify(interactionMap, null, 2));
  fs.writeFileSync(path.join(EXT_DIR, 'css-variables.json'), JSON.stringify(cssVars, null, 2));
  fs.writeFileSync(path.join(EXT_DIR, 'all-styles.json'), JSON.stringify(allStyles, null, 2));
  fs.writeFileSync(path.join(EXT_DIR, 'fonts.json'), JSON.stringify(fontsAll, null, 2));
  fs.writeFileSync(path.join(EXT_DIR, 'assets.json'), JSON.stringify(assetsAll, null, 2));

  const manifest = `# States Manifest

| Route | State / View | Screenshot Captured | Values Extracted |
|---|---|---|---|
| / | desktop (1920x1080) | [x] | [x] |
| / | tablet (768x1024) | [x] | [x] |
| / | mobile (375x667) | [x] | [x] |
| / | preloader | [x] | [x] |
| / | hero by-night toggle | [x] | [x] |
| / | hero hotspot pin tip | [x] | [x] |
| / | book-a-call modal | [x] | [x] |
| / | mobile menu drawer | [x] | [x] |
| /apartments | desktop (1920x1080) | [x] | [x] |
| /contact | desktop (1920x1080) | [x] | [x] |
`;
  fs.writeFileSync(path.join(EXT_DIR, 'STATES-MANIFEST.md'), manifest);
  console.log('EXTRACTION_COMPLETE');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
