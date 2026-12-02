import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = process.env.ASSET_SRC_DIR || path.resolve('public/assets/raw');
const OUT_DIR = path.resolve('public/assets');

function findLatest(prefix) {
  const files = fs.readdirSync(ARTIFACT_DIR)
    .filter(f => f.startsWith(prefix) && /\.(jpg|jpeg|png|webp)$/i.test(f))
    .sort();
  if (!files.length) throw new Error(`Missing artifact: ${prefix}`);
  return path.join(ARTIFACT_DIR, files[files.length - 1]);
}

async function buildHeroPair() {
  const archPath = findLatest('architecture_hero');
  const W = 1920, H = 1080;

  const dayBuf = await sharp(archPath)
    .resize(W, H, { fit: 'cover', position: 'center' })
    .ensureAlpha()
    .raw()
    .toBuffer();

  await sharp(dayBuf, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 90 })
    .toFile(path.join(OUT_DIR, 'hero-day.webp'));
  console.log('Built clean photorealistic hero-day.webp');

  const nightBuf = Buffer.from(dayBuf);
  // Window & porch warm 2700K glow positions aligned to architecture_hero 1920x1080
  const warmLights = [
    // Upper floor UPVC horizontal ribbon & glass corner terrace
    { cx: 0.483, cy: 0.460, rx: 0.036, ry: 0.030, intensity: 1.05 },
    { cx: 0.578, cy: 0.455, rx: 0.052, ry: 0.036, intensity: 1.15 },
    { cx: 0.368, cy: 0.468, rx: 0.022, ry: 0.026, intensity: 0.85 },
    // Ground floor UPVC windows & warm timber entrance porch
    { cx: 0.495, cy: 0.640, rx: 0.034, ry: 0.040, intensity: 1.00 },
    { cx: 0.585, cy: 0.675, rx: 0.036, ry: 0.052, intensity: 1.25 },
    { cx: 0.654, cy: 0.630, rx: 0.032, ry: 0.042, intensity: 1.05 },
    { cx: 0.312, cy: 0.700, rx: 0.030, ry: 0.030, intensity: 0.80 },
    // Courtyard step glow
    { cx: 0.575, cy: 0.770, rx: 0.050, ry: 0.040, intensity: 0.50 }
  ];

  for (let y = 0; y < H; y++) {
    const ny = y / H;
    for (let x = 0; x < W; x++) {
      const nx = x / W;
      const i = (y * W + x) * 4;
      const r = nightBuf[i];
      const g = nightBuf[i + 1];
      const b = nightBuf[i + 2];

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      let nr = r * 0.17 + lum * 12;
      let ng = g * 0.24 + lum * 24;
      let nb = b * 0.43 + lum * 52 + 12;

      if (ny < 0.40 && b > r) {
        const skyFactor = Math.max(0, 1 - ny / 0.40);
        nr *= (1 - 0.35 * skyFactor);
        ng *= (1 - 0.25 * skyFactor);
        nb = Math.min(255, nb * (1 - 0.12 * skyFactor));
      }

      let glow = 0;
      for (const gl of warmLights) {
        const dx = (nx - gl.cx) / gl.rx;
        const dy = (ny - gl.cy) / gl.ry;
        const d2 = dx * dx + dy * dy;
        if (d2 < 3.2) glow += gl.intensity * Math.exp(-d2 * 1.45);
      }
      if (glow > 0.01) {
        const k = Math.min(1.4, glow);
        nr = Math.min(255, nr + 245 * k * 0.65);
        ng = Math.min(255, ng + 185 * k * 0.52);
        nb = Math.min(255, nb + 95 * k * 0.24);
      }

      nightBuf[i] = Math.max(0, Math.min(255, Math.round(nr)));
      nightBuf[i + 1] = Math.max(0, Math.min(255, Math.round(ng)));
      nightBuf[i + 2] = Math.max(0, Math.min(255, Math.round(nb)));
    }
  }

  await sharp(nightBuf, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 90 })
    .toFile(path.join(OUT_DIR, 'hero-night.webp'));
  console.log('Built clean pixel-aligned hero-night.webp');
}

buildHeroPair().catch(e => { console.error(e); process.exit(1); });
