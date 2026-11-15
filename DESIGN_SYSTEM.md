# CROREPATI BROADCAST DESIGN SYSTEM (CBDS v2.0)
## Professional Television Game-Show Production Standard

---

### 1. PHILOSOPHY & ART DIRECTION

The Crorepati Broadcast Design System is intentionally built to eliminate the generic "AI dashboard" look (arbitrary glassmorphism, floating cards with 24px borders, neon borders, and pastel gradients) in favor of **authentic, broadcast-grade television production aesthetics**.

Inspired by primetime television control rooms and central circular broadcast stages (e.g., *Kaun Banega Crorepati*, *Who Wants to Be a Millionaire*, *BBC Mastermind*), every pixel is grounded in:
1. **Architectural Grounding**: UI elements connect physically to the studio set via horizontal metallic silver rails, stage floor rings, and overhead lighting grids.
2. **Restrained Lighting & Purposeful Contrast**: Deep obsidian blue floor depths (`#020410` – `#070e2b`) lit by targeted theatrical spot beams, rather than unfocused blurred glows.
3. **Intentional Information Density**: The Host Control Studio provides high-density telemetry (sub-millisecond FFF timestamps, private answer verification keys, 4-group rosters, 20 soundboard triggers), while the Guest broadcast stage maintains cinematic clarity with high-contrast question legibility from 10 feet away.
4. **Authentic Metallic Materials**: Polished gold and brushed silver bevels modeled after broadcast screen graphics, rendered via precise SVG linear gradients and layered geometric borders.

---

### 2. COLOR PALETTE

#### A. Studio Environment & Depth (Obsidian Base)
* **Stage Void**: `#01030a` (Deepest backstage darkness)
* **Studio Surface**: `#030718` (Circular stage floor base)
* **Stage Mid-Tone**: `#081233` (Illuminated center floor)
* **Acoustic Panel Deep**: `#0d1b45` (Control-room boundary)

#### B. Broadcast Gold & Accents (The Prestige Spectrum)
* **Gold Highlight**: `#fef08a` (100 - Reflective crown glint)
* **Gold Primary**: `#eab308` (500 - Regal broadcast gold)
* **Gold Deep / Border**: `#ca8a04` (600 - Metallic beveled edge)
* **Gold Dark Anchor**: `#713f12` (900 - Shadowed recess)

#### C. Broadcast Blue & Silver Infrastructure
* **Metallic Silver Rail**: `#94a3b8` / `#cbd5e1` (Physical horizontal stage connector beams)
* **Broadcast Cyan Indicator**: `#38bdf8` (Live broadcast telemetry, room PIN, group badges)
* **Electric Studio Blue**: `#1d4ed8` (Active selection highlight)

#### D. Authoritative State Indicators
* **Answer Selected / Primed**: Amber Pulse (`#f59e0b`, `rgba(245, 158, 11, 0.25)`)
* **Host Private Verified Correct**: Emerald Broadcast Green (`#10b981`, `rgba(16, 185, 129, 0.2)`)
* **Host Private Incorrect**: Crimson Red (`#ef4444`, `rgba(239, 68, 68, 0.2)`)
* **Safe Haven Milestone**: Luminescent Cyan-White (`#e0f2fe`)

---

### 3. TYPOGRAPHY SYSTEM

Typography is split strictly into **Broadcast Telemetry & Display** vs **High-Readability Body & Questions**.

* **Headline / TV Show Branding**: `Cinzel`, `Trajan`, or uppercase `Inter` Display with 0.15em letter-spacing.
* **Stage Question Text**: High-contrast, clean sans-serif (`Inter`, -apple-system) set at `clamp(1rem, 2vw, 1.35rem)` with generous line-height (`1.5`) and balanced text wrap for maximum television monitor readability.
* **Option Keys & Bullets**: Diamond bullet `❖` (`&#x2756;`) in Gold `#f59e0b` followed by bold capital letter (`A.`, `B.`, `C.`, `D.`).
* **Telemetry & Timers**: Tabular numbers (`font-variant-numeric: tabular-nums; font-family: ui-monospace, SFMono-Regular, monospace`) to prevent layout jitter during sub-millisecond countdowns.

---

### 4. GEOMETRIC SHAPES & STAGE BEAMS

* **Hexagonal Question Bar**:
  - Horizontal metallic connector lines spanning 100% of the stage width behind the question box.
  - Symmetrical 45° chamfered or beveled outer edges inspired by broadcast chyron graphics.
* **Answer Grid (2x2)**:
  - Symmetrical dual-column arrangement (`A` & `B` in row 1, `C` & `D` in row 2).
  - Center silver crossbeam connecting the four option plates.
* **Circular Studio Stage**:
  - SVG concentric stage rings representing the illuminated arena floor with radial lighting gradients.

---

### 5. MOTION & ANIMATION TIMINGS

Motion is divided cleanly between **Motion for React** (spring micro-interactions) and **GSAP** (timeline-based theatrical reveals):

1. **Option Selection**: `scale: 1.015`, spring stiffness 400, damping 25.
2. **Answer Lock**: 0.2s flash to Amber `#f59e0b` with pulsating metallic border.
3. **Public Answer Reveal (Stage)**:
   - 1.2s suspense hesitation.
   - 3-beat strobe on the correct option.
   - Solid emerald illumination (`#10b981`) with radial shockwave.
4. **50:50 Lifeline Elimination**:
   - Staggered 0.4s fade and blur (`opacity: 0.15; filter: blur(2px)`) on the two incorrect options.
5. **Call a Friend Transition**:
   - Modal drawer with realistic rotary/keypad DTMF sound and synchronized 30s circular timer.

---

### 6. COMPONENT HEIGHTS & SPACING SCALE

* **Question Box Height**: Dynamic auto-fit with minimum height of `84px` on desktop, `72px` on laptop.
* **Answer Option Plate Height**: Uniform `64px` desktop / `56px` laptop.
* **Host Control Strip**: Top navigation `52px`, bottom audio soundboard `68px`.
* **Grid Spacing**: 12px gap for answer plates, 16px between question bar and grid.
* **Z-Index Layering**:
  - Layer 0: Radial background studio gradient & lighting spots.
  - Layer 1: SVG floor rings & metallic connector lines.
  - Layer 2: Broadcast interactive question & answer plates.
  - Layer 3: Overlays, modals (Call a Friend, Question Bank Admin).
  - Layer 4: Global notification toasts & confetti canvas.

---

### 7. ACCESSIBILITY & RESPONSIVENESS

* **Contrast Ratio**: Greater than 7:1 for all text against dark obsidian stage surfaces.
* **Keyboard Navigation**: Full arrow-key selection for answer options and Enter/Space to lock.
* **Screen Reader Support**: ARIA attributes on all interactive plates (`role="button"`, `aria-pressed`, `aria-label`).
* **Responsive Breakpoints**:
  - `1920x1080` (Broadcast Master HD / Presentation Screens)
  - `1366x768` (Standard Laptop Host Station)
  - `768x1024` (Tablet Stage Controller)
  - `390x844` (Contestant Mobile Hot Seat)
