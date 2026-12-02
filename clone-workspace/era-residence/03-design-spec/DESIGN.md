# Design System: JAKA Shillong Real Estate (ERA Architectural Monograph System)

## Visual Theme

An unhurried, editorial luxury real-estate monograph built around monumental high-contrast condensed serif headlines, sweeping calligraphic script accents, and wide geometric grotesk micro-labels. Surfaces alternate cleanly across four calibrated tones: warm limestone cream (`#f3f3ec`), deep wine burgundy (`#340c24`), powder sky ice-blue (`#b5cedb`), and crisp daylight/twilight architectural renders. Layout density is airy and monumental, anchored by a `1vw` fluid rem scale (`19.2px` at `1920px`, `14.4px` at `1440px`), rising Roman arch portals, chamfered octagonal hairline frames, 1px axis dividers, and custom-eased GSAP + Lenis scroll choreography (`0.4s` / `0.8s` / `1.2s`).

---

## Colors

| Token | Hex | RGB | Role / Usage | Confidence | Evidence |
|---|---|---|---|---|---|
| `--bg-cream` | `#f3f3ec` | `rgb(243, 243, 236)` | Primary editorial canvas, cards, cookie/tip cards | high | `css-variables.json` `--_colors---base-0--primary` |
| `--bg-burgundy` | `#340c24` | `rgb(52, 12, 36)` | Preloader, menu drawer, aerial frame, amenities backdrop, footer | high | `css-variables.json` `--_global-colors---brand-500--velvet-plum` |
| `--bg-powder` | `#b5cedb` | `rgb(181, 206, 219)` | Arch intro band, typology showcase, Book-a-Call modal, Contact page | high | `css-variables.json` `--_global-colors---brand-500--powder-sky` |
| `--ink-navy` | `#17233b` | `rgb(23, 35, 59)` | Primary ink on cream and powder-blue surfaces | high | `css-variables.json` `--_colors---base-1000--primary` |
| `--ink-navy-muted` | `#17233b99` | `rgba(23, 35, 59, 0.6)` | Secondary body copy and muted metadata | high | `css-variables.json` `--_colors---base-1000--gray-text` |
| `--ink-navy-line` | `#17233b1a` | `rgba(23, 35, 59, 0.1)` | Hairline borders, dividers, accordion separators | high | `css-variables.json` `--_colors---base-1000--line` |
| `--ink-white` | `#ffffff` | `rgb(255, 255, 255)` | Primary ink on burgundy and photography | high | `css-variables.json` `--_colors---white--primary` |
| `--ink-white-muted` | `#ffffffcc` | `rgba(255, 255, 255, 0.8)` | Secondary copy on dark/photo surfaces | high | `css-variables.json` `--_colors---white--gray-text` |
| `--ink-white-line` | `#ffffff33` | `rgba(255, 255, 255, 0.2)` | Hairline rules on burgundy/photo surfaces | high | `css-variables.json` `--_colors---white--line` |
| `--accent-blush` | `#f8bbcb` | `rgb(248, 187, 203)` | Secondary floral / highlight tint | high | `css-variables.json` `--_global-colors---brand-500--blush-bloom` |
| `--status-success` | `#1ba64b` | `rgb(27, 166, 75)` | Confirmation / active status | high | `css-variables.json` `--_colors---additional--success` |
| `--status-error` | `#e23d3d` | `rgb(226, 61, 61)` | Validation error | high | `css-variables.json` `--_colors---additional--error` |

---

## Gradients

| Token | Type | Angle / Shape | Color Stops (color @pos) | Applied to | Confidence | Evidence |
|---|---|---|---|---|---|---|
| `--grad-aerial-top` | linear | `180deg` | `rgb(243, 243, 236) @0%`, `rgba(243, 243, 236, 0) @100%` | `.loc-w_over-grad` cream-to-aerial blend | high | `cssom-summary.json` `.loc-w_over-grad` |
| `--grad-hero-scrim` | linear | `180deg` | `rgba(23, 35, 59, 0.32) @0%`, `rgba(23, 35, 59, 0.08) @50%`, `rgba(23, 35, 59, 0.42) @100%` | Hero legibility scrim | med | Derived from hero contrast |
| `--grad-scroll-fade` | linear | `180deg` | `rgba(255,255,255,0) @0%`, `rgb(255,255,255) @5.29%`, `rgb(255,255,255) @84.62%`, `rgba(255,255,255,0) @100%` | Scroll mask gradient | high | `cssom-summary.json` `.lot-s_info_t` |

---

## Typography (with Open-CDN Substitutions)

Root scale: `html { font-size: 1vw; }` on desktop (`>= 992px`), yielding `1rem = 19.2px` at `1920px` and `1rem = 14.4px` at `1440px`. Below `992px`, `html { font-size: clamp(12px, 2.083vw, 16px); }` (or responsive `--scale-ratio` adjustments).

| Level | Original Family (Reference) | Open-CDN Substitution | Size @1920px (`calc(Nrem/16)`) | Weight | Line-Height | Letter-Spacing | Transform | Evidence |
|---|---|---|---|---|---|---|---|---|
| Display H1 (`.h1`) | `ambroise-francois-std` | `"Bodoni Moda", "Playfair Display", serif` | `230.4px` (`12rem`) | `400` | `87.5%` | `-0.024em` | `uppercase` | `home.computed.json` `h1` + `cssom-summary.json` |
| Section H2 (`.h2`) | `ambroise-francois-std` | `"Bodoni Moda", serif` | `163.2px` (`8.5rem`) | `400` | `88.235%` | `-0.024em` | `uppercase` | `home.computed.json` `h3.h2` |
| Display H3 (`.h3`) | `ambroise-francois-std` | `"Bodoni Moda", serif` | `115.2px` (`6rem`) | `400` | `91.667%` | `-0.024em` | `uppercase` | `home.computed.json` `h2.h3` |
| Editorial H4 (`.h4`) | `ambroise-francois-std` | `"Bodoni Moda", serif` | `75.6px` (`3.9375rem`) | `400` | `88.889%` | `-0.016em` | `uppercase` | `home.computed.json` `h3.h4` |
| Quote / Sub H5 (`.h5`) | `ambroise-francois-std` | `"Bodoni Moda", serif` | `48px` (`2.5rem`) | `400` | `100%` | `-0.008em` | `uppercase` | `home.computed.json` `h4.h5` |
| Small Heading H6 (`.h6`) | `ambroise-francois-std` | `"Bodoni Moda", serif` | `33.6px` (`1.75rem`) | `400` | `100%` | `0em` | `uppercase` | `css-variables.json` `--_fonts---h6--size` |
| Script Accent 1 (`.a1`) | `sloop-script-three` | `"Pinyon Script", "Monsieur La Doulaise", cursive` | `230.4px` (`12rem`) | `400` | `100%` | `0em` | `none` | `home.computed.json` `h3.a1` |
| Script Accent 2 (`.a2`) | `sloop-script-three` | `"Pinyon Script", cursive` | `144px` (`7.5rem`) | `400` | `100%` | `0em` | `none` | `home.computed.json` `h2.a2` |
| Spaced Flank (`.c1`) | `ambroise-francois-std` | `"Bodoni Moda", serif` | `30px` (`1.5625rem`) | `400` | `112%` | `0.8em` | `uppercase` | `home.computed.json` `h4.c1` |
| Body P1 (`.p1`) | `"Maison Neue Extended"` | `"Plus Jakarta Sans", "Inter", sans-serif` | `15.6px` (`0.8125rem`) | `400` | `138.462%` | `-0.024em` | `none` | `home.computed.json` `h4.p1` |
| Body P2 (`.p2`) | `"Maison Neue Extended"` | `"Plus Jakarta Sans", sans-serif` | `13.2px` (`0.6875rem`) | `400` | `145.455%` | `-0.024em` | `none` | `css-variables.json` `--_fonts---p2--size` |
| Micro Label L1 (`.l1`) | `"Maison Neue Extended"` | `"Plus Jakarta Sans", sans-serif` | `13.2px` (`0.6875rem`) | `700` | `145.455%` | `0.048em` | `uppercase` | `home.computed.json` `h2.l1` |
| Micro Label L2 (`.l2`) | `"Maison Neue Extended"` | `"Plus Jakarta Sans", sans-serif` | `10.8px` (`0.5625rem`) | `700` | `133.333%` | `0.32em` | `uppercase` | `css-variables.json` `--_fonts---l2--size` |

---

## Spacing Scale

| Token | Base Value (`rem/16`) | @1920px (`1rem=19.2px`) | Where Observed | Confidence | Evidence |
|---|---|---|---|---|---|
| `--u-4` | `0.25rem` | `4.8px` | Micro gaps, card corners | high | `css-variables.json` |
| `--u-8` | `0.5rem` | `9.6px` | Button list gaps | high | `css-variables.json` |
| `--u-12` | `0.75rem` | `14.4px` | Pill vertical padding | high | `css-variables.json` |
| `--u-16` | `1rem` | `19.2px` | Grid gutter (`--grid-gap`) | high | `css-variables.json` |
| `--u-24` | `1.5rem` | `28.8px` | Cookie/Tip card padding, horizontal pill padding | high | `css-variables.json` |
| `--u-32` | `2rem` | `38.4px` | Menu item vertical gaps | high | `css-variables.json` |
| `--u-48` | `3rem` | `57.6px` | Page outer horizontal gutters (`--offset-l/r`) | high | `css-variables.json` |
| `--u-64` | `4rem` | `76.8px` | Modal card padding | high | `css-variables.json` |
| `--u-96` | `6rem` | `115.2px` | 1-cell vertical unit (`--1-cell-v`), section rhythm | high | `css-variables.json` |
| `--u-136` | `8.5rem` | `163.2px` | 1-cell horizontal unit (`--1-cell-h`) | high | `css-variables.json` |

---

## Border-Radius Scale & Chamfered Shapes

| Token | Value | @1920px | Where Used | Confidence | Evidence |
|---|---|---|---|---|---|
| `--radius-card` | `0.25rem` (`4px` base) | `4.8px` | Floating tip cards, cookie card, property cards | high | `cssom-summary.json` `.cookies_card` |
| `--radius-pill` | `2.5rem` (`40px` base) | `48px` | Pill buttons (`.btn`), close icon button | high | `cssom-summary.json` `.btn` |
| `--radius-circle` | `50%` | `50%` | Target pins, circular magnetic CTA, emblem | high | `cssom-summary.json` `.pin_dot`, `.btn-circle_bg` |
| `--radius-arch` | `50rem 50rem 0 0` | `50rem` top | Rising Roman arch portals (`.section.arch`) | high | `cssom-summary.json` `.section.arch` |
| Octagonal Chamfer | `clip-path: polygon(...)` | 1px hairline SVG/border | Preloader border, tip cards, filter bar, property cards | high | `home--preloader.png`, `apartments--1440.png` |

---

## Shadows

| Token | Value | Inset? | Where Used | Confidence | Evidence |
|---|---|---|---|---|---|
| `--shadow-none` | `none` | no | Flat editorial surfaces & pills | high | `home.computed.json` |
| `--shadow-float` | `0px 18px 48px rgba(23, 35, 59, 0.14)` | no | Cookie card, floating tip card | med | `home--sec-1.png` drop shadow under cookie card |

---

## Effects & Backdrop-Filter

| Token | Property | Value | Where Used | Confidence | Evidence |
|---|---|---|---|---|---|
| `--modal-scrim` | `backgroundColor` | `rgba(0, 0, 0, 0.6)` | Modal overlay backdrop | high | `cssom-summary.json` `.modal_over` |
| `--arch-outline` | `outline` | `1px solid rgba(255, 255, 255, 0.2)` | Double-lined rising preloader arch | high | `cssom-summary.json` `.preloader_bg_arch_is-1` |

---

## Motion (Durations, Easings & @keyframes)

| Token | Duration / Curve | Where Used | Evidence |
|---|---|---|---|
| `--dur-s` | `0.4s` | Text hide, quick fade, pill fill | `css-variables.json` + `era-app.js` |
| `--dur-m` | `0.8s` | Nav hover roll, tab/slider crossfade, modal close | `era-app.js` `durM = 0.8` |
| `--dur-l` | `1.2s` | Text/slide reveal, accordion expand, preloader arch, Lenis scroll | `css-variables.json` + `era-app.js` |
| `--ease-in-out` | `cubic-bezier(0.76, 0, 0.24, 1)` | Arch expansion, tab highlight, clip reveals | `css-variables.json` |
| `--ease-out` | `cubic-bezier(0.25, 1, 0.5, 1)` | Text reveals, modals, accordion | `css-variables.json` |
| `--ease-in` | `cubic-bezier(0.5, 0, 0.75, 0)` | Hide exits, pin pulse decay | `css-variables.json` |
| `loaderEase` | `M0,0,C0,0,0.13,0.34,0.238,0.442,...` | 4s preloader hairline progress | `era-app.js` |
| `@keyframes spin` | `0% rotate(0deg) -> 100% rotate(360deg)` | Circular logo orbit | `cssom-summary.json` |
| `@keyframes marquee` | `0% translateX(-50%) -> 100% translateX(0%)` | Drifting highland cloud/mist layers | `cssom-summary.json` |

---

## States (Hover, Focus, Active)

| Element | State | Property Delta | Evidence |
|---|---|---|---|
| `.nav-item` / `.btn` | `:hover` | Dual-text SplitText vertical character roll (`durM` `0.8s`), underline scaleX `1 -> 0` | `era-app.js` `initNavItemHover`, `initLinkHover` |
| `.btn-circle` | `:hover` | SVG `stroke-dasharray` arc expands from `4.17%` to `50%` circumference + subtle magnetic cursor follow | `era-app.js` `initBtnCircleHover`, `initMagneticEffect` |
| `.pin-dot` | `idle / :hover / active` | Infinite radial pulse (`1x -> 1.6x`, `1.2s`), `+` rotates `-90deg` on hover, opens chamfered `.floating-tip` | `era-app.js` `initPins`, `initFloatingTips` |
| `[data-accordion-card]` | `.is-active` | Content `height: 0 -> auto` (`1.2s`), `+` icon rotates `-45deg` into `×` | `era-app.js` `initAccordion` |

---

## Layout & Measured Breakpoints

| Name | Real `@media` Condition | Source | Key Layout Changes |
|---|---|---|---|
| Desktop | `(min-width: 992px)` | `cssom-summary.json` + `era-app.js` `breakPoint = 992` | `1vw` root scale, 8/10/12-col CSS grids, pinned horizontal Concept scroll, magnetic cursor, desktop top-right links |
| Tablet & Mobile | `screen and (max-width: 991px)` | `cssom-summary.json` | 4-col grid collapse, `.b-desk` hidden / `.b-mob` shown, `MENU :` drawer trigger, vertical stacked Concept section, mobile modal tips |
| Small | `screen and (max-width: 767px)` | `cssom-summary.json` | Single-column cards, tighter outer gutters |
| Tiny | `screen and (max-width: 479px)` | `cssom-summary.json` | Stacked footer links, adjusted display scale |

---

## Assets (100% Original Meghalaya Artwork — Zero Hotlinks)

- `public/assets/hero-day.webp` (`1920×1080`): Blender 5.2 Cycles OPTIX render of Shillong Assam-type stone & burgundy-roof heritage residence (daylight).
- `public/assets/hero-night.webp` (`1920×1080`): Blender 5.2 Cycles OPTIX render of the identical residence camera at Shillong indigo twilight.
- `public/assets/amenities-twilight.webp` (`1920×1080`): Blender 5.2 Cycles twilight courtyard & pine hills render.
- `public/assets/courtyard-quote.webp`, `shillong-aerial.webp`, `typology-house.webp`, `typology-plot.webp`, `typology-viewpoint.webp`, `space-garden.webp`, `space-terrace.webp`, `gallery-1..4.webp`, `architecture-hero.webp`, `blossom-accent.png`, `mist-cloud.png`: Bespoke Meghalaya architectural & botanical imagery generated specifically for this build.

---

## Theme Tokens

| Role | Light (`cream`) | Brand (`powder-sky`) | Dark (`burgundy`) |
|---|---|---|---|
| Surface | `#f3f3ec` | `#b5cedb` | `#340c24` |
| Primary Ink | `#17233b` | `#17233b` | `#ffffff` |
| Muted Ink | `rgba(23, 35, 59, 0.6)` | `rgba(23, 35, 59, 0.6)` | `rgba(255, 255, 255, 0.8)` |
| Divider Line | `rgba(23, 35, 59, 0.1)` | `rgba(23, 35, 59, 0.14)` | `rgba(255, 255, 255, 0.2)` |

---

## Design Guardrails

**Do**
- Maintain strict alternation between Cream (`#f3f3ec`), Powder Sky (`#b5cedb`), Deep Burgundy (`#340c24`), and full-bleed photography.
- Keep all uppercase display serif headings (`font-weight: 400`) tight (`-0.024em` tracking, `87.5%–91.6%` line-height).
- Use `1px` hairline borders and chamfered octagonal corners on cards and filter bars; keep surfaces flat without heavy blur/glassmorphism.
- Honor `prefers-reduced-motion: reduce` so preloader and GSAP triggers settle cleanly.

**Don't**
- Never introduce pure `#000000` black backgrounds or generic purple/indigo SaaS gradients.
- Never apply bold `700`/`800` weight to display serif headings or script accents.
- Never replace the 1vw desktop fluid typography scaling with fixed small pixel headings.

---

## Agent Prompt Guide

Use this file as the single design authority when building pages or components:
1. Pull every color, radius, spacing, and motion variable from `src/styles/tokens.css`.
2. Preserve the 4-tone surface system (`#f3f3ec`, `#340c24`, `#b5cedb`, `#17233b`).
3. Use `Bodoni Moda` (`400`, uppercase, tight leading) for monumental headings, `Pinyon Script` (`400`) for tilted (`-12deg`) calligraphic accents, and `Plus Jakarta Sans` (`400`/`700`) for body and tracked micro-labels.
4. Keep responsive collapse at `991px` (`breakPoint = 992`) and wire Lenis + GSAP ScrollTrigger respecting `prefers-reduced-motion`.
