# Motion Design Guidelines — Apple-Quality Choreography

## 1. Core Philosophy

Motion in CROREPATI is an essential storytelling instrument, not cosmetic decoration. Every animation mirrors the dramatic tension, physical lighting, and deliberate timing of a live television broadcast. Following Apple Human Interface Guidelines and television production standards, motion is governed by:

1. **Physical Plausibility**: Elements move with weight, momentum, and natural deceleration curves.
2. **Spatial Continuity**: Surfaces transition seamlessly from previous states without jarring disappears or chaotic layout pops.
3. **Intentional Suspense**: Motion timing reinforces the high-stakes game-show atmosphere (e.g. suspenseful answer locking, dramatic timer sweeps, grand milestone reveals).
4. **Performance & Dignity**: All animations run at a locked 60 FPS using GPU-accelerated CSS transforms (`translate3d`, `scale`, `opacity`) without layout thrashing.

---

## 2. Physics & Easing Specifications

### Spring Constants (Framer Motion)
- **Interactive Press / Tap**:
  - `stiffness: 500, damping: 30, mass: 0.8` (immediate, crisp tactile response)
- **Card Selection & Focus**:
  - `stiffness: 350, damping: 25, mass: 1.0` (smooth physical lift with subtle settle)
- **Modal & Overlay Entrances**:
  - `stiffness: 280, damping: 28, mass: 1.2` (weighty, cinematic television entrance)

### Standard Timing Curves (CSS & GSAP)
- **Broadcast Easing (Ease Out Quad)**: `cubic-bezier(0.25, 1, 0.5, 1)` — Default for question reveals and panel slides.
- **Dramatic Deceleration (Ease Out Expo)**: `cubic-bezier(0.16, 1, 0.3, 1)` — For the opening logo sweep and winner fanfare.
- **Suspense Anticipation (Ease In Out)**: `cubic-bezier(0.65, 0, 0.35, 1)` — For countdown sweeps and lifeline triggers.

---

## 3. Screen-by-Screen Choreography

### A. Opening Logo Reveal
1. **0.0s – 0.6s**: Dark studio floor glows progressively with dual cyan key lights.
2. **0.6s – 1.4s**: Concentric circular stage geometry illuminates from center outward.
3. **1.4s – 2.2s**: Official CROREPATI emblem scales from `0.9` to `1.0` with `opacity: 0 -> 1` and spring settle.
4. **2.2s – 3.0s**: Metallic champagne light sweep (`linear-gradient(90deg, transparent, rgba(245,208,97,0.6), transparent)`) glides at 45° across the golden chakra rim.
5. **3.0s – 3.8s**: Display title slides in with controlled optical tracking and opening audio flourish.

### B. Hot Seat Question Transition
1. **Exit (0.0s – 0.25s)**: Outgoing question and 4 options scale slightly down (`0.98`) and fade out (`opacity: 0`).
2. **Stage Reset (0.25s – 0.4s)**: Timer resets to 45s without layout jitter; stage spotlight refocuses.
3. **Question Reveal (0.4s – 0.7s)**: New question capsule drops smoothly (`translateY(-8px -> 0)`), accompanied by the authentic TV reveal chord.
4. **Staggered Option Cascade (0.6s – 1.0s)**:
   - Option A: enters at `+100ms`
   - Option B: enters at `+160ms`
   - Option C: enters at `+220ms`
   - Option D: enters at `+280ms`
5. **Timer Activation (1.0s)**: Suspense clock tick loop starts in synchronization.

### C. Answer Selection & Lock
- **Selection**: Instantaneous color shift to amber/gold with a 2px expansion (`scale: 1.02`), triggering `audioManager.play('answer_select')`.
- **Host Lock Action**: The option card flashes gold twice (`animation: tv-lock-pulse 400ms`), locks to solid gold, suspense loop terminates, and the dramatic lock audio cue fires.

### D. 50:50 Lifeline Transition
- The two eliminated options do not simply vanish. They dissolve over `450ms` (`opacity: 1 -> 0.12`, `filter: blur(2px)`), keeping option positions intact so the remaining two choices stay stable.

### E. Fastest Finger First (FFF) Reordering
- Reorder items utilize Framer Motion `<Reorder.Group>` with spring physics.
- Reordered items effortlessly glide past each other without DOM re-mounts.
- Submission triggers a locked pulse with confirmation badge.

### F. Winner Ceremony
- Full-screen gold confetti burst (`canvas-confetti`).
- Stage spotlights pulse in triumph.
- Winner card elevates with deep metallic gold rim and celebration audio.

---

## 4. Accessibility & Reduced Motion

- **`prefers-reduced-motion` compliance**: All CSS animations and Framer Motion variants respect the user's OS accessibility preference.
- When reduced motion is enabled:
  - Spring scales and translations are collapsed to simple, high-contrast opacity dissolves (`150ms`).
  - Confetti and intense light sweeps are disabled.
  - Timers, answer locks, and host verifications update instantaneously with crisp color changes.
- **Skippable Intros**: Any cinematic opening sequence provides a visible `Skip Intro` button responding within `16ms`.
