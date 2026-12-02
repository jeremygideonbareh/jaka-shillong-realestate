# Component Map: JAKA Shillong Real Estate

### Preloader [5a][shared]
- DOM source: `home.dom.html` `[data-master-preloader]` / `[data-preloader]`
- Structure: Deep burgundy curtain (`#340c24`), chamfered octagonal hairline frame, giant diagonal *"Shillong"* script watermark (`opacity: 0.05`), 4-petal white rosette emblem, `JAKA / SHILLONG` + *"Meghalaya"* lockup flanked by `K H A S I` / `H I L L S`, vertical 1px progress track + live `00`→`100` counter + `25°34'44"N · 91°53'36"E` coordinates, exiting via rising double-lined Roman arch (`--arch-w`, `--arch-y`).
- States: First visit full boot sequence (~2.8s); repeat visit / `prefers-reduced-motion: reduce` instant reveal.

### FloatingHeader & MobileMenu [5a][shared]
- DOM source: `header` + `.modal.menu`
- Structure: Fixed top-left rotating circular `JAKA SHILLONG · REAL ESTATE` emblem + 4-petal core; fixed top-right `SELECT / A PROPERTY` (underline dual-roll), `BOOK A CALL`, `CONTACT` on desktop; `MENU :` toggle on `<=991px` opening deep burgundy `The Menu` overlay.
- States: Dynamic `theme-on-dark` / `theme-on-light` ink inversion based on underlying section color.

### ScrollTelemetryBar [5a][shared]
- DOM source: `[data-s-bar]`
- Structure: Fixed left-margin (`--offset-l`) 1px track, scrubbing thumb, live `00`–`100` percentage readout, vertical `SCROLL ↓` label (hidden on `<=991px`).

### BookCallModal & CookieCard [5a][shared]
- DOM source: `.modal` (`[data-modal-cta]`) & `.cookies` (`[data-cookies]`)
- Structure: Powder-blue (`#b5cedb`) centered 2:1 card with tilted *"Book a call"* script heading, central circular emblem + vertical hairline divider, underline inputs (`Name`, `Email`, `Phone`, `Message`), Privacy link, `SUBMIT` pill + WhatsApp fallback (`+91 98622 15517`). Cookie card fixed bottom-right in cream (`#f3f3ec`) with tilted *"Cookies"* script and `ACCEPT / DECLINE`.

### SiteFooter [5a][shared]
- DOM source: `footer.site-footer`
- Structure: Deep burgundy (`#340c24`), `To top ↑`, oversized `+91 98622 15517` serif link, `SHILLONG, MEGHALAYA, INDIA · @JAKA_SHILLONG_REALESTATE`, copyright `JAKA Shillong Real Estate. ©2026 All rights reserved`, Privacy/Terms legal drawer triggers.

### HomeSections 0–13 [5b:home]
- **Sec 0 Hero**: Day/Night Blender render crossfade, `JAKA / SHILLONG` + *"Meghalaya"*, 3 pulsing `.pin_dot` hotspots opening chamfered `.floating-tip-card` callouts, circular `View available properties` CTA.
- **Sec 1 ArchIntro**: Scroll-scrubbed rising powder-blue Roman arch flanked by `KHASI` / `HILLS`.
- **Sec 2/3 ValueCarousel**: 3-slide editorial switcher (`1 / 2 / 3`) with diagonal clip-path transitions.
- **Sec 4 CourtyardQuote**: Full-bleed Meghalaya Assam-type residence + `Advisory Team · JAKA Shillong` quote.
- **Sec 5 ConceptHorizontal**: Cream canvas + cherry blossom accents + pinned desktop horizontal track (`Meghalaya` → `New Shillong & Khasi Hills` → `The hills you wanted`) + Shillong distance curve.
- **Sec 6 AerialMasterPlan**: Drifting cloud/mist marquee + **interactive click-and-drag pan (`Drag to see more`)** over `shillong-aerial.webp` + 4 clickable Shillong site pins with chamfered callout cards.
- **Sec 7 TypologyCarousel**: 3 property typologies (`Hillside Homes`, `Residential Plots`, `Scenic & Highway Acreage`) deep-linking to `./properties.html?type=...`.
- **Sec 8 ScaleStatement**: Monumental scale typography (`1,920 to 6,000+ sq.ft.`).
- **Sec 9 StickyAmenities**: 5 interactive selector rows over sticky Blender twilight backdrop.
- **Sec 10 SpaceArchGallery**: Rising cream arch, 2-col burgundy-framed garden + terrace specs, interactive 4-slide gallery (`1 / 4` .. `4 / 4`).
- **Sec 11 ArchitectureShowcase**: Monumental `ARCHITECTURE` statement + Meghalaya craft credits.
- **Sec 12 CredentialsAccordion**: 4 oversized serif rows (`Agency`, `Buy & Sell`, `Verified Plots`, `2026`) with `+`/`×` toggle & cherry blossom accents.
- **Sec 13 PreFooterCTA**: `Perfect hill views / From highland plots & homes` + circular CTA.

### PropertiesCatalog [5b:properties]
- DOM source: `apartments--1440.png` + `era-app.js` `initFilter`/`initSort`/`initReset`/`initBenefitCards`
- Structure: `PROPERTIES` + live count (`15`), chamfered octagonal filter bar (`CATEGORY`, `ZONE`, `SORT BY`, `RESET`), 3-column chamfered listing cards, 3 architectural pillar cards interspersed, empty state (`NOTHING FOUND`).

### ContactPage [5b:contact]
- DOM source: `contact--1440.png`
- Structure: Powder-blue canvas, vertical `HOME / CONTACT` breadcrumb, `CONTACT US` giant title, 3-column info (`MESSAGE US`, `BASE IN SHILLONG`, `TALK TO US: +91 98622 15517 / WHATSAPP`), interactive Shillong architectural vector site map SVG.
