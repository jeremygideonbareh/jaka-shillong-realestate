# JAKA Shillong Real Estate

Architectural monograph showcase and interactive property catalog for **JAKA Shillong Real Estate** (`@jaka_shillong_realestate`, Shillong, Meghalaya — `+91 98622 15517`), engineered with Vite, GSAP ScrollTrigger, and Lenis smooth scroll.

## Quick Start

```bash
npm install
npm run dev        # Start local Vite development server
npm run build      # Build production bundle into dist/
npm run preview    # Preview built dist/ on http://localhost:4173
npm run qa:assert  # Run Playwright computed-style + interactive verification gate
```

## Pages & Features

- **Home (`index.html`)** — 15-section editorial showcase:
  - **Loader**: burgundy screen with the wordmark, a `00%–100%` counter and an arch that opens onto the hero. Its styles (`src/styles/loader.css`) and fonts are inlined into `index.html` at build time so it paints before the main stylesheet. It waits for the typefaces and hero photo (6s at most) and shows once per visit.
  - **Hero Day / Night & Architectural Pins**: Seamless pixel-aligned `BY DAY` / `BY NIGHT` residence toggle plus 3 pulsing architectural target pins opening chamfered callout cards (*Khasi Stone & Timber*, *Highland Light & UPVC*, *Your Private Sanctuary*).
  - **Editorial Value Carousel, Courtyard Quote & Horizontal Concept Pin**: Pinned desktop horizontal scroll track (`Meghalaya` → `New Shillong` → `The Hills You Wanted`) with locality markers.
  - **Interactive Aerial Master Plan**: Drifting highland cloud marquee, pointer **click-and-drag pan** across Shillong ridges, and 4 clickable site inspection pins (*Langkyrding Solar Building*, *Mawlai Mawkynroh*, *Laitkor Mawrie*, *Mawlai Umsaw Damsite*).
  - **Typology Switcher, Sticky Twilight Amenities, Space Gallery & Credentials Accordion**: Full interactive controls across desktop, tablet, and mobile (`<=991px` drawer).
- **Properties (`properties.html`)** — 15 Shillong listings, with every price, size and landmark taken from the Instagram post in its `ref`, across Mawlai, Laitkor, Langkyrding Shyiap, Tynring, Lumkhyriem, Mawkhanu, Siejiong, Mawlynrei, and Baniun with live URL-synced Category, Zone, and Sort filters plus direct WhatsApp & Book-a-Call inquiries.
- **Contact (`contact.html`)** — Powder-sky contact showcase featuring a custom vector drafting map of Shillong corridors with interactive locality pins.

## Substitutions & Original Artwork

No external site media, proprietary fonts, or third-party templates were hotlinked or copied. Every font and visual asset was replaced with open-CDN typography and locally synthesized Meghalaya artwork:

### Typography Substitutions (Open fonts, self-hosted in `public/assets/fonts`)
| Role | Open-CDN Substitution | Metrics & Treatment |
|---|---|---|
| Monumental Display Serif | `Bodoni Moda` (`400`) | Tight leading (`87.5%–91.6%`), `-0.024em` tracking, `1vw` fluid scaling |
| Calligraphic Script Accents | `Pinyon Script` (`400`) | `-8deg` to `-12deg` tilted overlays & preloader watermark |
| UI & Body Grotesk | `Plus Jakarta Sans` (`400`, `700`) | Uppercase micro-labels (`0.048em` / `0.32em` tracking) & clean body copy |

### Meghalaya Artwork & 3D Production
- **Blender 5.2 Cycles Scenes** (`scripts/blender/render_shillong_residence.py`, `scripts/blender/render_interiors.py`): Procedural 3D architectural massing of an Assam-type Shillong residence (stepped Khasi stone plinth, *ekra* timber battens, maroon corrugated CGI roof, UPVC glazing, pine & cherry blossom context).
- **Photorealistic Meghalaya Architectural Suite** (`scripts/build-hero-pair.mjs`, `scripts/process-assets.mjs`):
  - `hero-day.webp` & pixel-aligned `hero-night.webp` (`1920×1080`) featuring a Shillong stone-and-timber residence with maroon corrugated roof, UPVC windows, pink Himalayan cherry blossoms, and warm `2700K` twilight window/porch lighting.
  - `amenities-twilight.webp` (`1920×1080`) twilight Assam-type veranda scene.
  - `courtyard-quote.webp`, `shillong-aerial.webp`, `typology-house.webp`, `typology-plot.webp`, `typology-viewpoint.webp`, `space-garden.webp`, `space-terrace.webp`, `gallery-1..3.webp`, `architecture-hero.webp`, alpha-keyed `blossom-accent.png`, and procedurally synthesized transparent `mist-cloud.png`.
- **Custom Vector Marks & Maps**: Hand-authored 4-petal geometric rosette emblem, circular rotating wordmark, chamfered octagonal frames, and Shillong corridor drafting map SVG.

## Style Gate & Verification Results

Verified against `clone-workspace/era-residence/03-design-spec/assertions.json` (`Cycle 2`):
- **Production Build (`npm run build`)**: Clean exit `0`
- **`scripts/assert-styles.mjs`**: **`61 / 61 passed, 0 failed`** (`06-qa/cycle-2/metrics.json`)
- **Responsive & Interactive Suite (`06-qa/cycle-2/interactive-report.json`)**: `16 / 16` checks passing (`0` horizontal overflow at `768×1024` and `375×667`, `0` console errors, `0` failed asset requests).

## Publishing

`npm run build`, then commit the contents of `dist/` to the `gh-pages` branch.
