# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Broadcast Show Host & Production Director**: Operates the master production control console in the studio, manages the 20-contestant queue across 4 groups, controls Fastest Finger First (FFF) countdowns, verifies answers privately with zero leak risk, drives Hot Seat question transitions, triggers authentic lifelines (50:50 and Call-a-Friend), and manages the 20-channel broadcast soundboard.
2. **Studio Contestants (20 Participants)**: Compete on dedicated podium touchscreens. Participate in real-time FFF ordering rounds, enter the Hot Seat upon winning, view broadcast questions, listen to synchronized audio excerpts, inspect high-resolution full-face portraits, and take cues from the host.
3. **Studio Audience & Screen Observers**: Watch the synchronized 16:9 television stage display with cinematic studio lighting, authentic question ladder, dramatic suspense timing, and celebratory milestone ceremonies.

## Product Purpose

CROREPATI is an interactive television broadcast game-show production system inspired by *Kaun Banega Crorepati* (KBC). It provides an end-to-end tournament engine managing 20 contestants through four sequential Fastest Finger First groups, 140 unique verified questions across three distinct question modalities (Regular Multiple Choice, Audio Identification of famous Indian songs, and Full Face Portrait Identification of iconic Indian personalities), real-time host-synchronized answering, two authentic lifelines, and a broadcast soundboard.

## Positioning

Unlike generic quiz web applications, CROREPATI is engineered specifically as a television broadcast operating environment. It strictly enforces broadcast role separation (guests are interactive during FFF, but strictly view-only during Hot Seat where the host exclusively selects contestant answers), prevents answer key leaks through server-side sanitization, operates on sub-millisecond submission timing, and reproduces the atmospheric tension, acoustics, and visual staging of high-budget television production.

## Operating Context

- **Environment**: Dual-screen or multi-device live production studio connected via low-latency local network (WebSockets / BroadcastChannel API).
- **Physical Framing**: Fixed 16:9 television studio ratio (1920×1080, 1600×900, 1366×768) designed to fit completely in-frame with zero vertical scroll or bottom clipping.
- **Rituals**: 
  1. Opening Television Logo Reveal & Studio Activation.
  2. Sequential 4-Group Tournament Queue.
  3. 30-Second Fastest Finger First with Sub-millisecond Audit.
  4. Winner Entry to Hot Seat with Dramatic Intro Music.
  5. 7-Question Money Ladder (₹1,000 to ₹1,00,000) with Safe Havens at Q3 and Q5.
  6. Lifeline Interventions (50:50 and Call-a-Friend phone dialogue).
  7. Final Winner Ceremony with stage illumination and victory fanfare.

## Capabilities and Constraints

- **Contestant Hierarchy**: Exactly 20 contestants divided into 4 sequential groups (Group 1: 6 contestants, Group 2: 6 contestants, Group 3: 6 contestants, Group 4: 2 contestants).
- **Question Distribution**: Exactly 7 unique questions per contestant (5 Regular questions, 1 Visual Full Face Identification question at Q3, 1 Audio Identification question at Q5). Zero repetition across all 140 questions.
- **Audio Authenticity**: 20 real downloadable Indian songs (instrumental, humming, acoustic, and rhythm covers).
- **Visual Authenticity**: 20 authentic, unmasked full-face photographs of illustrious Indian personalities across cinema, sports, history, science, industry, and arts.
- **Role Permissions**:
  - *Mode A (FFF)*: Contestants independently arrange 4 options and submit once with monotonic timestamp validation.
  - *Mode B (Hot Seat)*: Contestants are strictly view-only. The host verbally takes the contestant's choice, clicks the option on the production console, and confirms lock.
- **Lifelines**: 50:50 systematically removes two wrong options; Call-a-Friend initiates a realistic phone dialer sequence with audio feedback and timed expert consultation.

## Brand Commitments

- **Official Identity**: Preserves the authentic supplied circular CROREPATI emblem with golden chakra rim.
- **Visual Tone**: Deep midnight-blue studio atmosphere, concentric radial floor illumination, restrained cyan telemetry accents, metallic champagne-to-ivory gradient titles, and warm ivory body text.
- **Acoustic Signature**: 20 authentic television show cues including clock ticking, suspense loop, dramatic lock cue, correct/wrong chords, and celebratory milestone fanfares.

## Evidence on Hand

- Supplied logo: `public/assets/brand/crorepati-logo-transparent.png`.
- 140 verified questions: `src/data/questions.json`.
- 20 audio files: `public/assets/questions/audio/song/`.
- 20 full-face portrait photographs: `public/assets/questions/images/full/`.
- 20 authentic audio soundboard assets: `public/assets/audio/`.

## Product Principles

1. **Broadcast Dignity**: Every screen looks like it belongs on a prime-time national broadcast, not in an administrative SaaS dashboard.
2. **Intentional Richness**: The chrome remains quiet and dark; visual richness belongs exclusively to the stage, the personality portrait, the prize ladder, and the contestant's tension.
3. **Zero Answer Leaks**: Host controls private verification; guest displays remain strictly neutral gold upon lock with zero premature reveal.
4. **Natural Fluidity**: Interactions move with Apple-quality physical spring easing, never harsh or abrupt.
5. **Cultural Resonance**: Celebrate Indian cinema, music, cricket, history, and national icons with precision and respect.
