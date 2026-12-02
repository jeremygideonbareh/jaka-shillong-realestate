import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = process.env.ASSET_SRC_DIR || path.resolve('public/assets/raw');
const RAW_DIR = path.resolve('public/assets/raw');
const OUT_DIR = path.resolve('public/assets');

function findLatestArtifact(prefix) {
  const files = fs.readdirSync(ARTIFACT_DIR)
    .filter(f => f.startsWith(prefix) && /\.(jpg|jpeg|png|webp)$/i.test(f))
    .sort();
  return files.length ? path.join(ARTIFACT_DIR, files[files.length - 1]) : null;
}

async function createTransparentBlossom(srcPath, destPath) {
  const { data, info } = await sharp(srcPath)
    .resize(900, 900, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i], g = out[i + 1], b = out[i + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    // Pure or near-white studio background -> transparent with smooth feather
    if (minC > 228 && (maxC - minC) < 22) {
      const fade = Math.max(0, Math.min(1, (248 - minC) / 20));
      out[i + 3] = Math.round(fade * 255);
    }
  }
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(destPath);
}

async function createProceduralMistCloud(destPath) {
  const w = 1600, h = 420;
  // Smooth multi-lobe FBM-style misty cloud band on transparent RGBA
  const buf = Buffer.alloc(w * h * 4);
  const lobes = [
    { cx: 0.12, cy: 0.50, rx: 0.14, ry: 0.36, a: 0.72 },
    { cx: 0.25, cy: 0.42, rx: 0.17, ry: 0.40, a: 0.85 },
    { cx: 0.40, cy: 0.54, rx: 0.15, ry: 0.34, a: 0.78 },
    { cx: 0.56, cy: 0.44, rx: 0.18, ry: 0.42, a: 0.88 },
    { cx: 0.72, cy: 0.52, rx: 0.16, ry: 0.36, a: 0.80 },
    { cx: 0.88, cy: 0.46, rx: 0.15, ry: 0.38, a: 0.75 },
    { cx: 0.00, cy: 0.48, rx: 0.12, ry: 0.35, a: 0.70 },
    { cx: 1.00, cy: 0.48, rx: 0.12, ry: 0.35, a: 0.70 }
  ];

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    // Top & bottom soft fade
    const edgeV = Math.sin(Math.PI * ny);
    for (let x = 0; x < w; x++) {
      const nx = x / w;
      let density = 0;
      for (const lb of lobes) {
        const dx = (nx - lb.cx) / lb.rx;
        const dy = (ny - lb.cy) / lb.ry;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.2) {
          density += lb.a * Math.exp(-d2 * 2.2);
        }
      }
      // Subtle organic ripple
      const ripple = 0.88 + 0.12 * Math.sin(nx * 28 + ny * 11) * Math.cos(nx * 13 - ny * 7);
      const alpha = Math.max(0, Math.min(1, density * edgeV * ripple * 0.78));
      const idx = (y * w + x) * 4;
      buf[idx] = 247;
      buf[idx + 1] = 247;
      buf[idx + 2] = 242;
      buf[idx + 3] = Math.round(alpha * 255);
    }
  }

  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(destPath);
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // 1. Convert Blender renders
  for (const name of ['hero-day', 'hero-night', 'amenities-twilight', 'gallery-2', 'gallery-3']) {
    const src = path.join(RAW_DIR, `${name}.png`);
    if (fs.existsSync(src)) {
      await sharp(src).webp({ quality: 88 }).toFile(path.join(OUT_DIR, `${name}.webp`));
      console.log('Converted Blender render ->', `${name}.webp`);
    }
  }

  // 2. Convert generated JPGs
  const mapping = [
    ['courtyard_quote', 'courtyard-quote.webp', 1600],
    ['shillong_aerial', 'shillong-aerial.webp', 1920],
    ['typology_house', 'typology-house.webp', 1280],
    ['typology_plot', 'typology-plot.webp', 1280],
    ['typology_viewpoint', 'typology-viewpoint.webp', 1280],
    ['space_garden', 'space-garden.webp', 1000],
    ['space_terrace', 'space-terrace.webp', 1400],
    ['gallery_1', 'gallery-1.webp', 1440],
    ['gallery_2', 'gallery-2.webp', 1440],
    ['gallery_3', 'gallery-3.webp', 1440],
    ['architecture_hero', 'architecture-hero.webp', 1600]
  ];

  for (const [prefix, outName, maxW] of mapping) {
    const src = findLatestArtifact(prefix);
    if (!src) {
      console.warn('MISSING artifact for:', prefix);
      continue;
    }
    await sharp(src)
      .resize({ width: maxW, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(path.join(OUT_DIR, outName));
    console.log('Processed ->', outName);
  }

  // 3. Blossom transparent PNG
  const blossomSrc = findLatestArtifact('blossom_accent');
  if (blossomSrc) {
    await createTransparentBlossom(blossomSrc, path.join(OUT_DIR, 'blossom-accent.png'));
    console.log('Processed -> blossom-accent.png');
  }

  // 4. Procedural Highland Mist Cloud PNG
  await createProceduralMistCloud(path.join(OUT_DIR, 'mist-cloud.png'));
  console.log('Generated -> mist-cloud.png');
}

run().catch(e => { console.error(e); process.exit(1); });
