# File Tree: JAKA Shillong Real Estate (ERA Architectural Clone)

## Tech Stack Detected (evidence-based)
- Reference Stack: Webflow + GSAP (`3.15` + ScrollTrigger + CustomEase) + Lenis (`1.3.21`) + Barba.js (`recon.json`, `era-app.js`)
- Target Build Stack: Multi-page Vite (`package.json`) + Vanilla ES Modules + GSAP (`^3.13.0`) + Lenis (`^1.3.1`)
- Styling: Global CSS with CSS custom properties (`src/styles/tokens.css` as SOLE token authority)
- Language: JavaScript (ES Modules, no TypeScript overhead)
- Import alias: none (clean relative ESM imports)
- Themes: Multi-surface alternating theme classes (`theme-cream`, `theme-powder`, `theme-burgundy`, `theme-photo`) driven by scroll telemetry

## Build Order (contract §2)
1. `src/styles/tokens.css` & `src/styles/base.css` [5a]
2. `src/styles/components.css` & `src/data/listings.js` [5a]
3. `src/js/shared.js` (Preloader, Header/Menu Drawer, Scrollbar Telemetry, Book-a-Call Modal, Cookie Card, Footer, Arch Route Transition) [5a]
4. Pages & page-specific styles/motion [5b:home], [5b:properties], [5b:contact]

## Files to Create
```
jaka-shillong-realestate/
├── vite.config.js                      # [5a] Multi-page Vite config (base: './', index/properties/contact)
├── index.html                          # [5b:home] Route "/" — full 15-section JAKA Shillong homepage
├── properties.html                     # [5b:properties] Route "/properties.html" — 15 verified Shillong listings + filters
├── contact.html                        # [5b:contact] Route "/contact.html" — Powder-blue contact + Shillong vector site map
├── public/assets/                      # [4] 100% original Blender 5.2 + Meghalaya generated assets
│   ├── hero-day.webp
│   ├── hero-night.webp
│   ├── amenities-twilight.webp
│   ├── courtyard-quote.webp
│   ├── shillong-aerial.webp
│   ├── typology-house.webp
│   ├── typology-plot.webp
│   ├── typology-viewpoint.webp
│   ├── space-garden.webp
│   ├── space-terrace.webp
│   ├── gallery-1.webp .. gallery-4.webp
│   ├── architecture-hero.webp
│   ├── blossom-accent.png
│   └── mist-cloud.png
└── src/
    ├── data/
    │   └── listings.js                 # [5a] 15 verified @jaka_shillong_realestate listings & hotspot callouts
    ├── styles/
    │   ├── tokens.css                  # [5a] SOLE author of CSS custom properties & 1vw fluid scale
    │   ├── base.css                    # [5a] Reset, typography classes (.h1-.h6, .a1-.a2, .p1-.p2, .l1-.l2), grid
    │   ├── components.css              # [5a] Preloader, header, menu drawer, pills, circle CTA, modal, cookies, footer
    │   ├── home.css                    # [5b:home] All 15 homepage section styles & responsive breakpoints
    │   ├── properties.css              # [5b:properties] Filter bar, chamfered property grid, pillars, empty state
    │   └── contact.css                 # [5b:contact] Powder-blue layout, 3-col contact, Shillong vector map
    └── js/
        ├── shared.js                   # [5a] Lenis, Preloader, Emblem rotation, Telemetry bar, Modals, Cookies, Transitions
        ├── home.js                     # [5b:home] Hero day/night, Pins, Carousels, Horizontal Concept, Aerial Drag, Amenities, Gallery, Accordion
        ├── properties.js               # [5b:properties] Live URL-synced category/zone/sort filters + WhatsApp/Call modal bindings
        └── contact.js                  # [5b:contact] Interactive Shillong vector map pins + quick inquiry form
```

## Asset Map (100% Original — Zero Hotlinks)
| Used by | Source | Project Path | Target Dimensions |
|---|---|---|---|
| Hero Day | Blender 5.2 Cycles | `public/assets/hero-day.webp` | `1920×1080` |
| Hero Night | Blender 5.2 Cycles | `public/assets/hero-night.webp` | `1920×1080` |
| Sticky Amenities | Blender 5.2 Cycles | `public/assets/amenities-twilight.webp` | `1920×1080` |
| Full-bleed Courtyard | Image Generator | `public/assets/courtyard-quote.webp` | `1600×900` |
| Aerial Master Plan | Image Generator | `public/assets/shillong-aerial.webp` | `2100×900` |
| Typology Slides | Image Generator | `public/assets/typology-{house,plot,viewpoint}.webp` | `1200×900` |
| Space to Live In | Image Generator | `public/assets/space-{garden,terrace}.webp` | `960×1200` / `1200×900` |
| 4-Slide Gallery | Image Generator | `public/assets/gallery-{1..4}.webp` | `1400×900` |
| Architecture Showcase | Image Generator | `public/assets/architecture-hero.webp` | `1600×1000` |
| Blossom Accents | Image Generator + Sharp | `public/assets/blossom-accent.png` | `900×900` (alpha) |
| Drifting Clouds | Procedural Sharp/PNG | `public/assets/mist-cloud.png` | `1600×480` (alpha) |

## Failed/Stubbed Assets
- None. All assets are synthesized locally via Blender 5.2 and the image generator.

## CSS Variable Strategy
`src/styles/tokens.css` declares every color, typography scale, spacing unit, radius, and easing custom property on `:root` (`1vw` desktop scale, `@media (max-width: 991px)` responsive overrides). Page stylesheets consume tokens only.
