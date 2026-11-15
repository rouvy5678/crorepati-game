---
name: Crorepati Broadcast Television Design System
description: Premium Indian television game-show interface inspired by Kaun Banega Crorepati
colors:
  bg-studio: "#020514"
  bg-stage: "#040924"
  surface-card: "#060f33"
  surface-overlay: "#081545"
  surface-elevated: "#0c1d5c"
  border-hairline: "rgba(212, 175, 55, 0.25)"
  border-gold: "#d4af37"
  gold-metallic: "#d4af37"
  gold-champagne: "#f3d179"
  gold-ivory: "#fef9ee"
  gold-amber: "#f59e0b"
  cyan-key: "#00d2ff"
  cyan-glow: "#38bdf8"
  text-primary: "#f8fafc"
  text-secondary: "#cbd5e1"
  text-muted: "#64748b"
  text-gold: "#fde68a"
  state-correct: "#10b981"
  state-wrong: "#ef4444"
  state-selected: "#f59e0b"
typography:
  display:
    fontFamily: "Cinzel, Cormorant Garamond, Georgia, serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "0.08em"
  title:
    fontFamily: "Cinzel, Georgia, serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.05em"
  heading:
    fontFamily: "Inter, -apple-system, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.02em"
  body:
    fontFamily: "Inter, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.01em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.04em"
  caption:
    fontFamily: "Inter, -apple-system, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.04em"
  micro:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.625rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.05em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "10px"
  lg: "16px"
  xl: "24px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  stage: "48px"
components:
  button-primary:
    backgroundColor: "{colors.gold-metallic}"
    textColor: "{colors.bg-studio}"
    rounded: "{rounded.lg}"
    padding: "12px 28px"
  button-broadcast:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.gold-champagne}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
---

# Crorepati Broadcast Television Design System

## 1. Overview

The CROREPATI visual language is inspired by prime-time Indian game-show broadcasting, specifically the iconic visual, lighting, and stage geometry of *Kaun Banega Crorepati*. The design abandons generic AI SaaS cards, saturated purple gradients, and floating neon drop-shadows in favor of a cohesive physical television studio environment: deep midnight-navy spatial depth, concentric circular stage illumination, warm metallic champagne-gold highlights, restrained cyan telemetry accents, and crisp typography with tabular numerals.

## 2. Colors

### Palette Rationale
- **Studio Depth (Midnight Navy Ramp)**:
  - Base Studio Background: `#020514`
  - Broadcast Stage Floor: `#040924`
  - Control Console Surface: `#060f33`
  - Floating Modal / Telemetry Overlay: `#081545`
  - Elevated Active Card: `#0c1d5c`
- **Television Metallic Gold Ramp**:
  - Deep Bronze Base: `#926c15`
  - Rich Metallic Gold: `#d4af37`
  - Champagne Gold Highlight: `#f3d179`
  - Warm Ivory Apex: `#fef9ee`
- **Broadcast Stage Accents**:
  - Cyan Studio Spotlights: `#00d2ff` (used strictly for stage geometry lines and technical monitors)
  - Amber Timer: `#f59e0b`
  - Verification Emerald: `#10b981` (host-only verification and correct answer chord)
  - Verification Crimson: `#ef4444` (host-only wrong answer indicator)

### Anti-Slop Color Rules
1. **Zero Purple/Violet SaaS Gradients**: Under no circumstances may `purple-600`, `indigo-500`, or magenta gradients be used for backgrounds, cards, or buttons.
2. **Gold with Purpose**: Gold is reserved for the show emblem rim, contestant lock states, prize ladder milestones, and primary action buttons. It is never applied indiscriminately to every border.
3. **Contrast Compliance**: All text elements achieve a minimum of 4.5:1 contrast against their dark background surfaces.

## 3. Typography

### Typefaces
- **Display Headings**: Serif / High-contrast display with wide letter spacing (`Cinzel` or `Cormorant Garamond` fallback to `Georgia`) for major titles, opening screens, and winner milestones.
- **Interface & Questions**: Clean, high-legibility geometric/humanist sans (`Inter`, `-apple-system`, `BlinkMacSystemFont`) with weights 500 (medium) for body and 700 (bold) for options and labels.
- **Numbers & Telemetry**: Tabular monospace numbers (`JetBrains Mono`, `ui-monospace`) with `tabular-nums` CSS enabled to guarantee rock-solid timer and score updates with zero layout jitter.

### Text Gradients
Text gradients are applied selectively using CSS `background-clip: text` with a solid color fallback:
- **Major Show Titles**: Metallic Gold (`#d4af37`) → Champagne Gold (`#f3d179`) → Warm Ivory (`#fef9ee`).
- **Telemetry Indicators**: Cyan (`#00d2ff`) → Electric Sky (`#38bdf8`).
- **Body Copy**: Always solid high-contrast text (`#f8fafc` or `#cbd5e1`), never gradient.

## 4. Layout

### Television 16:9 Aspect Discipline
- The broadcast stage is designed around standard 16:9 television framing (`1920×1080`, `1600×900`, `1366×768`).
- The entire question area, four answer options, timer, and host verification key fit in-viewport without vertical clipping or scrolling.
- Responsive scaling gracefully compacts vertical padding on lower screen heights while preserving proportional optical weight.

### Stage Geometry
- Concentric stage floor rings rendered via crisp SVG vectors simulate the physical television studio set.
- Overhead spotlight cones illuminate the active contestant podium while keeping outer studio perimeters in deep atmospheric shadow.

## 5. Elevation & Depth

- **Surface Steps over Blurry Shadows**: Spatial hierarchy is created through graduated midnight-navy background lightness steps (`#020514` → `#060f33` → `#0c1d5c`) and delicate `1px` hairlines with `10–25%` gold opacity.
- **No Heavy Colored Glows**: Drop-shadows are neutral and tight (`rgba(0, 0, 0, 0.6)`), avoiding cartoonish neon aura artifacts.
- **Backdrop Blur Discipline**: Restrained `backdrop-blur-md` is used only on floating modal overlays (Phone-a-Friend, Contestant Manager) to maintain studio context.

## 6. Shapes

- **Stage Frame**: Wide 16:9 pill-contoured broadcast banner with custom chevron or angled end-caps.
- **Answer Option Cards**: Authentic hexagonal / angled-diamond television game-show capsules.
- **Border Radius Hierarchy**:
  - `6px` (`rounded-sm`): Small telemetry tags, audio waveform bars.
  - `10px` (`rounded-md`): Control buttons, queue items, prize ladder rows.
  - `16px` (`rounded-lg`): Question banner, modal dialogs.
  - `24px` (`rounded-xl`): Full-face portrait frame, central stage floor.

## 7. Components

### A. Question Banner
- Deep navy gradient capsule with dual metallic gold trim.
- Question text rendered in high-contrast warm white (`#f8fafc`) with comfortable optical breathing room.

### B. Answer Option Capsules
- 4 options (`A`, `B`, `C`, `D`) arranged in a 2×2 grid.
- Letter key badge in high-contrast amber/gold box.
- Interactive states:
  - *Default*: Deep navy `#030617` with subtle gold hairline border.
  - *Host Hover*: Elevated background `#070e28` with brighter gold rim.
  - *Selected (Pre-Lock)*: Pulsing gold border with amber fill.
  - *Locked*: Solid television gold `#d4af37` with dark slate text `#020514`.
  - *Host Verification*: Emerald `#10b981` (Correct) or Crimson `#ef4444` (Incorrect).
  - *Eliminated (50:50)*: 15% opacity with dashed hairline.

### C. Host Production Console
- High-density 3-panel command studio (Contestant Queue, 16:9 Stage Preview, Host Verifier & 20-Channel Soundboard).
- Host answer key clearly differentiated with prominent green badge (`HOST ONLY ✓`).

### D. Full Face Visual Stage
- Clean rectangular television bezel displaying unmasked portrait photograph.
- Subtle gold/cyan studio rim light with personality name and category telemetry overlay.

## 8. Do's and Don'ts

### Do:
- Use authentic Indian cultural references and supplied official assets.
- Keep the studio dark and atmospheric so the stage and contestants pop.
- Ensure all timers and countdowns use monospace tabular figures.
- Provide clear visual distinction between Host controls and Guest broadcast views.

### Don't:
- Never use AI purple/violet gradients or multi-color pastel washes.
- Never place glowing borders on every container.
- Never use emoji icons in professional television broadcast labels.
- Never leak correct answers to the guest screen during Hot Seat.
- Never allow options to clip at the bottom of the 16:9 frame.
