# Implementation Plan: Crorepati Interactive Quiz Show Platform (Group FFF, Authentic KBC Staging, Two Lifelines & Private Host Verification)

## 1. System Architecture & Tournament Workflow

### 1.1 Four-Group Tournament Structure (20 Contestants)
- **GROUP 1**: Guest 01 – Guest 06 (6 contestants, 6 sequential FFF $\to$ Hot-Seat cycles)
- **GROUP 2**: Guest 07 – Guest 12 (6 contestants, 6 sequential FFF $\to$ Hot-Seat cycles)
- **GROUP 3**: Guest 13 – Guest 18 (6 contestants, 6 sequential FFF $\to$ Hot-Seat cycles)
- **GROUP 4**: Guest 19 – Guest 20 (2 contestants, 2 sequential FFF $\to$ Hot-Seat cycles)

**Core Tournament Rules**:
- **Total Hot-Seat Rounds**: Exactly 20. Every single contestant plays their full 7-question hot-seat round.
- **Total FFF Selections**: Exactly 20 distinct FFF rounds across the show.
- **Total Main-Game Questions**: 140 unique verified questions (20 sets $\times$ 7 questions; no repetition across contestants).
- **FFF Pool**: 30+ verified chronological/numerical/scale ordering questions.
- **Strict Group Isolation**: Group $N+1$ does not start until all contestants in Group $N$ have completed their full 7 questions.
- **Progression Logic**:
  1. All eligible group members participate in the simultaneous FFF round.
  2. The contestant with the correct sequence and fastest server-timestamped time wins and enters the Hot Seat.
  3. The winner plays 7 unique questions ($₹1,000$ to $₹1,00,000$), marked `COMPLETED`, and is permanently excluded from subsequent FFF rounds.
  4. The next FFF round begins immediately among remaining members of the same group until all group members complete their Hot Seat round.
  5. The show transitions to the next group until all 20 contestants finish.

---

## 2. Lifeline System: Exactly Two Lifelines (50:50 & Call a Friend)

All other lifelines (Audience Poll, Ask the Expert, Flip/Switch Question) are completely removed from both interfaces, backend schemas, and UI panels.

### 2.1 Lifeline 1: 50:50
- **Mechanics**: Removes exactly two incorrect answer options, leaving one correct option and one randomly preserved incorrect option.
- **Visual & Audio**:
  - Dramatic whoosh/shatter sound stinger.
  - Smooth opacity/fade-out animation on the eliminated options on both host and guest screens simultaneously.
  - Eliminated options become unclickable and visually dimmed.
- **Sync & State**: Tracked in `lifeline_usage` table and room state (`fifty_fifty_used: true`, `eliminated_options: ['A', 'C']`).

### 2.2 Lifeline 2: Call a Friend
- **Mechanics & Broadcast Experience**:
  - Realistic animated telephone dialer & in-call modal overlay on both screens.
  - Authentic audio: Touch-tone dialing beeps followed by phone ringing tone, and simulated voice connection stinger.
  - Friend Profile: Displays selected friend avatar, full name, occupation/specialty.
  - Dedicated 30-Second Countdown Timer with rhythmic audio ticks.
  - Friend Advice Card: Real-time dialogue reveal showing the friend's suggested option (e.g., "I'm 85% sure it is B") and confidence bar.
  - Host Controls: Host can start the call, trigger the friend's response reveal, or terminate the call early.
  - Automatic Exit: When the 30s timer expires or call is dismissed, the interface automatically transitions back to the active question with the timer restored.

### 2.3 Lifeline Governance
- Exactly two lifeline buttons displayed on both Host and Guest interfaces.
- Each lifeline can be used at most once per contestant.
- Once activated and resolved, the button is permanently disabled with a "USED" status badge.
- Lifeline usage is saved to the persistent database.

---

## 3. Host-Only Private Answer Verification & Anti-Leak Security

### 3.1 Host Private Verification Panel
When the guest locks an answer:
1. **Server Validation**: The backend validates the answer immediately and calculates the result.
2. **Host Private Display**:
   - The correct answer option is highlighted in **Vibrant Green** with a **Green Checkmark (✓)** in the host's private view.
   - The guest's submitted option is displayed with an amber/red border.
   - If the guest submitted correctly: Green checkmark on the option and a prominent banner:
     ```
     CORRECT ANSWER: B | GUEST SUBMITTED: B | RESULT: CORRECT
     ```
   - If the guest submitted incorrectly: The actual correct option remains highlighted in Green (✓), and the guest's choice is highlighted in **Red (✗)**:
     ```
     CORRECT ANSWER: B | GUEST SUBMITTED: D | RESULT: INCORRECT
     ```
   - Complete question explanation and verified source reference link are visible to the host.

### 3.2 Guest Screen Neutral Locked State
The guest interface strictly conceals all answer verification:
- **No Green Highlights**: Correct answer indicators, checkmarks, and labels are never shown to the guest.
- **Locked Overlay**: After clicking "Lock Answer", the guest screen displays:
  ```
  YOUR ANSWER HAS BEEN LOCKED
  PLEASE WAIT FOR THE HOST
  ```
- All four options remain in their locked/frozen styling without revealing correctness until the host explicitly triggers a dramatic broadcast reveal.

### 3.3 Server-Side Projection & Network Security
- **Separate Payloads**: The server constructs distinct WebSocket/Realtime payloads:
  - `host_payload`: Contains `question`, `options`, `correct_option`, `explanation`, `source_url`, and `verification_status`.
  - `guest_payload`: Contains strictly `question`, `options`, `is_locked`, `active_lifelines`. The `correct_option` and `explanation` are physically stripped on the server.
- Even if a guest inspects Network tabs, WebSocket frames, or React DevTools, the correct answer does not exist in client memory.

### 3.4 Host Next Question Controller
- In the host dashboard, a prominent **NEXT QUESTION** button activates once an answer is verified.
- Clicking **NEXT QUESTION**:
  1. Persists the previous answer and score to PostgreSQL.
  2. Updates the contestant's cumulative score and prize ladder step.
  3. Increments question index ($1 \to 7$).
  4. Resets option selection and countdown timer.
  5. Synchronizes the new question to both screens immediately (zero artificial delays).
  6. Plays the question reveal stinger and starts the suspense background loop.
- After Question 7: Displays the contestant's Round Summary Screen, updates the master tournament leaderboard, and enables the host to launch the next FFF round.

---

## 4. Visual Staging & KBC Authenticity Mode

Synthesized from our code-level inspection of `devXprite/kbc`, `gracygulati7/KBC`, `JAY-YOS/KBC`, and `katyanireddy/KBC-game`:
- **Stage Depth**: Deep midnight navy radial studio backdrop (`radial-gradient(circle at center, #111b47 0%, #060b26 65%, #020617 100%)`).
- **Horizontal Connecting Beams**: Horizontal metallic lines (`::after` pseudo-elements) spanning the viewport behind the question and option panels.
- **Diamond Bullet Notation**: Classic `❖` (`&#x2756;`) diamond prefix preceding option badges (`❖ A:`, `❖ B:`, `❖ C:`, `❖ D:`).
- **7-Tier Money Ladder**:
  - Q1: ₹1,000
  - Q2: ₹2,000
  - Q3: ₹5,000 (Safe Haven 1)
  - Q4: ₹10,000
  - Q5: ₹20,000 (Safe Haven 2)
  - Q6: ₹50,000
  - Q7: ₹1,00,000
  - Active level highlighted in gold with ambient particle glow.
- **Fastest Finger First (FFF) UI**:
  - 4 interactive slots (1, 2, 3, 4) with drag-and-drop and tap-to-order mechanics.
  - Sub-millisecond timer display and instant lock.

---

## 5. Instant Production Audio Engine

- **Web Audio API Preloading**: All cues decoded into memory buffers on session start.
- **Zero-Latency Sound Cues**:
  - `intro.mp3`: Studio broadcast intro fanfare.
  - `fff_start.mp3`: Fast ticking countdown stinger.
  - `fff_winner.mp3`: Victory fanfare & audience applause.
  - `contestant_entry.mp3`: Hot seat entrance brass stinger.
  - `question_reveal.mp3`: Deep metallic sub-bass impact.
  - `suspense_loop.mp3`: Tension drone with synced heartbeat pulse.
  - `clock_tick.mp3`: Rhythmic countdown ticks.
  - `answer_select.mp3`: Crisp metallic click.
  - `answer_lock.mp3`: Dramatic lock thud.
  - `correct_answer.mp3`: Triumphant ascending brass flourish.
  - `wrong_answer.mp3`: Dramatic brass dissonance and gong.
  - `phone_dialing.mp3`: Realistic touch-tone DTMF beeps.
  - `phone_ring.mp3`: Telephone ring tone.
  - `fifty_fifty.mp3`: Elimination whoosh / sonic beam.
  - `prize_milestone.mp3`: Milestone fanfare.
  - `final_winner.mp3`: Grand orchestral victory celebration.
- Sourced and synthesized fallbacks documented in `public/assets/ASSET_MANIFEST.md`.

---

## 6. Question Bank: 140 Main + 30 FFF Verified Questions

- **20 Main Sets $\times$ 7 Progressive Questions = 140 Questions**:
  - Q1: Very Easy | Q2: Easy | Q3: Moderate | Q4: Medium | Q5: Difficult | Q6: Very Difficult | Q7: Expert.
  - Indian & World History, Geography, Science, Constitution, Culture, Sports, Literature, Logic.
  - Complete with explanations and verified source URLs.
- **30 FFF Ordering Questions**:
  - 4-item chronological, size, distance, or numerical sequences with verified correct permutations.
- **Admin Management Console**:
  - Search, filter by set/difficulty/category, edit, delete, verify, duplicate check, and JSON import/export.

---

## 7. Dual Interface Specifications

### 7.1 Host Control Dashboard (Desktop Widescreen)
- **Top Header**: Group Badge (Group 1–4), Tournament Counter, Master Timer, Audio Controls.
- **Left Panel**: 4 Group Accordions with live contestant statuses (`WAITING_GROUP`, `ELIGIBLE_FOR_FFF`, `IN_FFF`, `FFF_WINNER`, `ON_HOT_SEAT`, `COMPLETED`) and real-time FFF sub-millisecond leaderboard.
- **Center Stage**:
  - Live 1:1 broadcast mirror.
  - Private Host Verification Panel with green checkmark (✓), red cross (✗), and guest submission breakdown.
  - Controls: "Start FFF", "Show Question", "Timer Toggle", "Lock", "Reveal", "Next Question".
  - Lifeline controls: Trigger 50:50, Launch Call a Friend dialer.
- **Right Panel**: 7-tier money ladder and active contestant lifeline status.
- **Bottom Bar**: Master 20-channel soundboard with individual volume sliders.

### 7.2 Guest Interface (Mobile & Desktop Responsive)
- **Login**: Room PIN + Contestant Access Code.
- **Context Views**:
  - *Waiting Room*: Group bracket, active player on hot seat.
  - *Active FFF*: Rapid 4-slot sequence ordering UI.
  - *Hot Seat*: Full-screen TV stage, question & 4 options with diamond bullets `❖`, lock button, 50:50 and Call a Friend lifelines, and neutral locked state.
  - *Completed*: Final winnings summary and tournament scoreboard.

---

## 8. Implementation Steps

1. **Step 1: Foundation & Dependencies**
   - Initialize Next.js App Router project with TypeScript, Tailwind CSS, Lucide Icons, Framer Motion, and Canvas Confetti.
   - Sourced and synthesized audio cues in `public/assets/audio/`.
   - Write `public/assets/ASSET_MANIFEST.md`.
2. **Step 2: Question Banks Implementation**
   - Populate 140 verified 7-question main sets and 30 verified 4-item FFF questions.
   - Build admin question management and verification console.
3. **Step 3: High-Performance Web Audio Engine**
   - Implement preloaded `AudioManager` with zero-latency buffer playback and synthesized TV cues.
   - Build host soundboard and telephone audio FX.
4. **Step 4: KBC Broadcast Visual Staging**
   - Implement circular 3D studio stage with dynamic spotlights, concentric LED rings, and horizontal connecting beams.
   - Build elongated hexagonal question panels, A/B/C/D option blocks with diamond bullet `❖`, vertical prize ladder, and circular timer.
5. **Step 5: Group-Based FFF & Tournament State Machine**
   - Implement 4-group progression, atomic FFF evaluator, and Hot Seat 7-question engine.
   - Build server-authoritative time sync and preloading cache.
6. **Step 6: Private Host Verification & Next Question Controller**
   - Build host-only answer verification panel with green checkmark, red error badge, and private status.
   - Implement secure payload projection stripping answer keys on guest channels.
   - Implement instant Next Question transition.
7. **Step 7: Two-Lifeline Engine (50:50 & Call a Friend)**
   - Wire 50:50 option elimination animation and audio.
   - Build realistic Call a Friend telephone dialing modal, 30s timer, friend profile, and advice card.
8. **Step 8: Host Control Dashboard & Guest Interface**
   - Complete widescreen host dashboard and responsive mobile/desktop guest screens.
9. **Step 9: Tournament Scoreboard & Grand Finale**
   - 20-contestant leaderboard, exportable results, and celebratory confetti.
10. **Step 10: Multi-Client Performance & Security Testing**
    - Two-browser verification ensuring zero answer leakage on guest DevTools, sub-100ms response times, and complete 20-contestant tournament execution.
