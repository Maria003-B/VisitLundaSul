---
name: Coastal Sovereign
colors:
  surface: '#041329'
  surface-dim: '#041329'
  surface-bright: '#2c3951'
  surface-container-lowest: '#010e24'
  surface-container-low: '#0d1c32'
  surface-container: '#112036'
  surface-container-high: '#1c2a41'
  surface-container-highest: '#27354c'
  on-surface: '#d6e3ff'
  on-surface-variant: '#bcc9c6'
  inverse-surface: '#d6e3ff'
  inverse-on-surface: '#233148'
  outline: '#879391'
  outline-variant: '#3d4947'
  surface-tint: '#6bd8cb'
  primary: '#6bd8cb'
  on-primary: '#003732'
  primary-container: '#29a195'
  on-primary-container: '#00302b'
  inverse-primary: '#006a61'
  secondary: '#e9c176'
  on-secondary: '#412d00'
  secondary-container: '#604403'
  on-secondary-container: '#dab36a'
  tertiary: '#4fdbc8'
  on-tertiary: '#003731'
  tertiary-container: '#00a392'
  on-tertiary-container: '#00302a'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#ffdea5'
  secondary-fixed-dim: '#e9c176'
  on-secondary-fixed: '#261900'
  on-secondary-fixed-variant: '#5d4201'
  tertiary-fixed: '#71f8e4'
  tertiary-fixed-dim: '#4fdbc8'
  on-tertiary-fixed: '#00201c'
  on-tertiary-fixed-variant: '#005048'
  background: '#041329'
  on-background: '#d6e3ff'
  surface-variant: '#27354c'
typography:
  display-hero:
    fontFamily: Nunito Sans
    fontSize: 56px
    fontWeight: '800'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-hero-mobile:
    fontFamily: Nunito Sans
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-xl:
    fontFamily: Nunito Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.015em
  headline-xl-mobile:
    fontFamily: Nunito Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Nunito Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Nunito Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.005em
  headline-sm:
    fontFamily: Nunito Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.08em
  metric-stat:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 30px
    letterSpacing: -0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 3rem
  margin-mobile: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system establishes an ultra-high-net-worth (UHNW) architectural aesthetic tailored for global destinations, sovereign investment visas, bespoke hospitality, and prime real estate acquisition. 

The visual ethos blends **Refined Coastal Minimalism** with **Warm Editorial Modernism**. It rejects aggressive corporate fintech coldness in favor of maritime prestige, quiet wealth, and effortless clarity. 

### Emotional Core & Tenets
- **Quiet Authority:** Ample breathing room, calculated symmetry, and disciplined content density evoke security, stability, and enduring value.
- **Architectural Sophistication:** Surfaces utilize frosted glassmorphism against oceanic navy backdrops, reminiscent of sea-facing penthouse glass and private lounge interiors.
- **Warm Prestige:** Champagne gold highlights convey luxury and advisory access without feeling gaudy or transactional.

## Colors

The palette revolves around deep nocturnal waters, mineral teal currents, and muted champagne sands. Designed natively in dark mode to heighten the cinematic imagery of premier coastal developments.

### Palette Hierarchy & Intent
- **Canvas & Deep Baselines:** `#0A192F` (Deep Coastal Abyss) serves as the primary canvas; `#0F172A` acts as the elevated surface layer.
- **Primary Mineral Action:** `#0D9488` (Deep Emerald Teal) anchors key interactions, verified yields, and primary CTAs. `#14B8A6` provides radiant energy on hover and active states.
- **Prestige Accent:** `#C5A059` (Champagne Gold) and `#E2C391` designate premier sovereign tiers, golden visa statuses, yield metrics, and exclusive access badges.
- **Atmospheric Neutral Tint:** Border and glass highlights use slate-tinged white overlays (`rgba(255, 255, 255, 0.08)` to `rgba(255, 255, 255, 0.16)`), preserving high visual contrast against dark backgrounds.

## Typography

Typography balances approachable human grandeur with computational precision:
- **Nunito Sans** delivers rounded, sculptured headlines that temper financial institutional coldness with Mediterranean and coastal warmth.
- **Inter** provides hyper-legible tabular alignment, legal disclaimers, metadata points, and portfolio financial tracking.

Uppercase tracking should be applied exclusively to labels, tags, and category chips using `label-sm` or `label-md` with widened letter-spacing.

## Layout & Spacing

A 12-column fluid grid system with strict max-width constraints (1440px desktop container) anchors the layouts.

### Structural Logic
- **Canvas Margins:** Wide 48px (`3rem`) margins on desktop elevate the editorial, magazine-grade feel. On mobile, margins compress to 20px (`1.25rem`) to maximize screen estate.
- **Rhythm:** Generous section spacing (`space-xl` and above) gives property imagery and investment prospectuses room to breathe.
- **Reflow Rules:** 12 columns on desktop collapse into 6 columns on tablet (768px - 1024px) and a single-column stacked hierarchy on mobile (&lt; 768px).

## Elevation & Depth

Visual hierarchy uses frosted glassmorphism, luminous backdrops, and delicate hairline perimeter framing:

### Surface Stack
1. **Base Ocean:** `#0A192F` solid ground.
2. **Elevated Cards:** Translucent slate (`rgba(15, 23, 42, 0.7)`) layered over a `16px` backdrop blur.
3. **Card Borders:** 1px hairline borders tinted in `rgba(255, 255, 255, 0.08)`, catching top-edge specular highlights.
4. **Hero Accent Depth:** Ambient teal and gold radiance behind hero property cards using radial blurs (`blur(80px)` at 15% opacity).
5. **Interactive Lift:** On hover, cards transition to `rgba(15, 23, 42, 0.85)` with a targeted teal rim glow (`box-shadow: 0 12px 32px -4px rgba(13, 148, 136, 0.2)`).

## Shapes

The design system employs **Level 2 (Rounded)** shape language:
- Base interactive elements (buttons, inputs, tabs) maintain a tailored `0.5rem` (`8px`) radius.
- Glassmorphic investment cards, destination showcases, and dialogue panels scale up to `1rem` (`16px`) corner radius.
- Badges and status pills use fully rounded circular capsules (`9999px`) to visually contrast against rectangular content modules.

## Components

### Buttons
- **Primary Investment Action:** Solid `#0D9488` teal background, sharp white Inter bold text (`label-md`), `0.5rem` radius, with subtle 1px border `rgba(20, 184, 166, 0.4)`. Hover expands an interior glow to `#14B8A6`.
- **Prestige Secondary (Private Wealth/Concierge):** Solid hairline outline of `#C5A059`, champagne gold text, transparent background. Hover transitions to `rgba(197, 160, 89, 0.12)`.
- **Ghost/Tertiary:** High-contrast neutral text (`#F8FAFC`) with subtle slate hover tint.

### Cards & Property Showcase
- Built with glassmorphism over `#0F172A`.
- 16:9 or 4:3 high-resolution destination image header with gradient fade into the container base.
- Prominent yield badge pinned to the upper right corner.
- Bottom partition displaying legal visa eligibility, minimum buy-in (using `metric-stat`), and concierge link.

### Chips & Verification Badges
- **Golden Visa / Sovereign Tier:** Solid border in `#C5A059` at 30% opacity, fill `rgba(197, 160, 89, 0.1)`, typography in `label-sm` with gold text.
- **Teal ESG / Verified Property:** Emerald teal tint `rgba(13, 148, 136, 0.12)`, text `#14B8A6`.

### Form Fields & Acquisition Filters
- Background: `rgba(15, 23, 42, 0.6)`.
- Border: 1px `rgba(255, 255, 255, 0.12)`, shifting to `#14B8A6` on active focus.
- Placeholder text in soft slate-gray (`#94A3B8`).

### Selection Controls
- **Radio & Checkboxes:** Unchecked state features an understated slate rim. Active state is flooded with `#0D9488` featuring a crisp white geometric check/dot indicator.

### Additional Signature Components
- **Opportunity Prospectus Accordion:** Clean, border-bottom separated panels detailing IRR, exit liquidity, and sovereign citizenship timelines.
- **Investment Calculator Slider:** Track in `#0F172A`, filled progress track in gradient teal-to-gold, with a solid `#C5A059` tactile handle.