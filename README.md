# Crorepati — Interactive Television Quiz Show Platform

A complete, fully functional, premium-quality interactive television quiz show website inspired by the authentic gameplay, staging, and atmosphere of **Kaun Banega Crorepati (KBC)**.

---

## 🌟 Key Features

### 1. Dual Synchronized Interfaces
- **BUTTON 1: ENTER AS HOST**
  - Desktop-first game-show control dashboard.
  - Live 1:1 broadcast stage preview.
  - 20-contestant queue management across 4 sequential groups.
  - Instant Fastest Finger First (FFF) controllers and sub-millisecond leaderboard monitor.
  - **Host-Only Private Answer Verification**: Real-time green highlight with checkmark (✓) and guest submission breakdown concealed from the guest.
  - **Instant Next Question Control**: Advances questions with zero artificial delays.
  - Master 20-channel soundboard with independent BGM, SFX, and Master volume sliders.
- **BUTTON 2: JOIN AS GUEST**
  - Responsive for mobile and desktop screens.
  - Room PIN (`7860`) & Contestant Access Code login (`KBC-101` to `KBC-402`).
  - Context-aware views: Spectator Waiting Room, Active 4-slot FFF Ordering, Hot Seat Question Mode, and Final Certificate/Summary.
  - **Strict Answer Concealment**: Neutral locked state ("YOUR ANSWER HAS BEEN LOCKED / PLEASE WAIT FOR THE HOST") preventing answer leakage.

### 2. Group-Based Fastest Finger First (FFF) Tournament
- 20 contestants divided into 4 sequential groups:
  - **GROUP 1**: Guests 01–06 (6 contestants, 6 sequential FFF $\to$ Hot-Seat rounds)
  - **GROUP 2**: Guests 07–12 (6 contestants, 6 sequential FFF $\to$ Hot-Seat rounds)
  - **GROUP 3**: Guests 13–18 (6 contestants, 6 sequential FFF $\to$ Hot-Seat rounds)
  - **GROUP 4**: Guests 19–20 (2 contestants, 2 sequential FFF $\to$ Hot-Seat rounds)
- **Every single contestant receives a full 7-question hot-seat round (20 total hot-seat rounds)**.
- Sub-millisecond timing records the fastest 100% correct sequence.

### 3. Verified Question Bank (140 Main + 30 FFF)
- Exactly 20 distinct sets $\times$ 7 progressive difficulty levels = 140 unique verified main questions.
  - Q1: Very Easy ($₹1,000$)
  - Q2: Easy ($₹2,000$)
  - Q3: Moderate ($₹5,000$ — Safe Haven 1 🛡️)
  - Q4: Medium ($₹10,000$)
  - Q5: Difficult ($₹20,000$ — Safe Haven 2 🛡️)
  - Q6: Very Difficult ($₹50,000$)
  - Q7: Expert ($₹1,00,000$)
- 30 verified 4-item chronological/scale ordering FFF questions.
- Built-in **Admin Question Manager** for CRUD, verification toggles, and JSON export/import.

### 4. Exactly Two Lifelines
1. **50:50**: Smoothly eliminates two incorrect options with laser sound FX and dimmed styling.
2. **Call a Friend**: Realistic animated telephone interface with DTMF dialing, phone ringing, friend profile, 30-second countdown, advice card, and confidence percentage.

### 5. Broadcast Audio Engine & Authenticity Staging
- Centralized `AudioManager` powered by Web Audio API preloaded buffers and HTML5 fallback.
- Iconic horizontal metallic connecting beams spanning across the question and option boxes.
- Classic diamond bullet notation `❖` (`&#x2756;`).
- 3D circular illuminated floor with concentric LED rings and animated spotlights.
- Asset rights documented in `public/assets/ASSET_MANIFEST.md`.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js v18+ (tested on Node v22)
- npm or yarn

### Installation
```bash
# Clone or navigate to the workspace
cd "c:\Users\Administrator\Downloads\kbc jb intern"

# Install dependencies
npm install

# Build production bundle
npm run build

# Start the application
npm run start
# or start in development mode
npm run dev
```

Open `http://localhost:3000` in your web browser.

---

## 🎮 How to Test with Two Browsers (Host vs Guest)

1. **Browser Window 1 (Host)**:
   - Click **ENTER AS HOST**.
   - Review the room code (default `7860`) and the 20 contestants in Group 1.
   - Click **❖ LAUNCH GROUP 1 FFF ROUND**.
   - Click **Start FFF 30s Countdown**.
2. **Browser Window 2 (Guest)**:
   - Click **JOIN AS GUEST**.
   - Enter Room PIN `7860` and select `Arjun Sharma (GUEST-01)` or `Priya Mukherjee (GUEST-02)`.
   - Arrange the 4 options into Slots 1, 2, 3, 4.
   - Click **LOCK & SUBMIT ORDER**.
3. **In Host Dashboard**:
   - Notice the incoming submission appears immediately with sub-millisecond elapsed time.
   - Click **Reveal FFF Winner**.
   - Click **Call Winner to Hot Seat**.
   - Click **SHOW QUESTION 1**.
4. **In Guest Window**:
   - The question and 4 options appear immediately with zero artificial delay.
   - Select an option and click **LOCK ANSWER**.
   - Verify that the guest sees "YOUR ANSWER HAS BEEN LOCKED / PLEASE WAIT FOR THE HOST" without seeing the correct answer.
5. **In Host Dashboard**:
   - Host sees the private verification banner with the green checkmark (✓) and guest verdict.
   - Click **REVEAL ANSWER TO GUEST**.
   - Click **NEXT QUESTION** to immediately advance to Question 2.
6. **Lifelines**:
   - Test **50:50** to see two options fade out.
   - Test **CALL A FRIEND** to see the animated telephone dialer, ring, and 30s advice box.

---

## 📂 Project Structure

```
├── public/
│   └── assets/
│       ├── audio/              # 17 broadcast audio cues (WAV & MP3)
│       ├── images/             # Lifeline & graphic assets
│       └── ASSET_MANIFEST.md   # Rights, licenses, and sources manifest
├── src/
│   ├── app/
│   │   ├── globals.css         # Television stage custom CSS
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Main router (Home, Host, Guest, Winner)
│   ├── components/
│   │   ├── AdminQuestionManager.tsx  # Admin question CRUD & JSON export
│   │   ├── AnswerOption.tsx          # Hexagonal answer block with ❖
│   │   ├── CircularTimer.tsx         # SVG countdown clock
│   │   ├── FFFOrderBoard.tsx         # 4-slot sequence ordering UI
│   │   ├── GuestLogin.tsx            # PIN & Access Code entry
│   │   ├── GuestScreen.tsx           # Mobile & desktop contestant screen
│   │   ├── HostDashboard.tsx         # 4-panel widescreen host dashboard
│   │   ├── HostSoundboard.tsx        # 20-channel audio soundboard
│   │   ├── LifelineControls.tsx      # 50:50 & Call a Friend controllers
│   │   ├── PhoneFriendModal.tsx      # Realistic telephone dialer & advice
│   │   ├── PrizeLadder.tsx           # 7-tier money ladder
│   │   ├── QuestionPanel.tsx         # Elongated hexagonal question box
│   │   ├── StudioStage.tsx           # 3D circular floor & spotlights
│   │   └── WinnerScreen.tsx          # Grand finale celebration & CSV export
│   ├── data/
│   │   ├── fffQuestions.json         # 30 verified FFF ordering questions
│   │   ├── initialContestants.ts     # 20 registered guests (4 groups)
│   │   └── questions.json            # 140 verified questions (20 sets x 7)
│   ├── types/
│   │   └── game.ts                   # TypeScript interfaces
│   └── utils/
│       ├── audioManager.ts           # Web Audio API engine
│       └── syncEngine.ts             # BroadcastChannel & Realtime sync
├── scripts/
│   ├── build_question_banks.js       # Question dataset compiler
│   ├── generate_audio_assets.js      # 16-bit PCM WAV synthesizer
│   ├── test_gameplay_flow.js         # Automated end-to-end test runner
│   └── verify_questions.js           # Question integrity checker
├── package.json
├── tailwind.config.js
└── tsconfig.json
```
