# CROREPATI COMPONENT INVENTORY & REUSED ASSETS
## Curated UI Libraries, Open-Source Resources & Customizations

This inventory documents all open-source components, design libraries, and architectural primitives researched and incorporated into the Crorepati Television Game Show platform, along with their source URLs, licences, and adaptations.

---

### 1. COMPONENT REGISTRY

| Component / Pattern | Origin / Source | License | Purpose in Project | Adaptations & Customizations |
|:---|:---|:---|:---|:---|
| **Spotlight Card / Studio Stage Lighting** | 21st.dev & React Bits (`julienthibeaut/spotlight`) | MIT | Broadcast spotlight beam tracking on question panels and stage floor rings | Adapted from general SaaS card to theatrical dual-axis stage spotlight with metallic gold and obsidian beam highlights |
| **Sortable List / Reorder Plate** | 21st.dev & `@dnd-kit/sortable` | MIT | Fastest Finger First (FFF) 4-option chronological ordering | Replaced generic draggable items with authentic diamond-bullet `❖` metallic plates with touch, mouse, and keyboard accessible reordering |
| **Accessible Dialog Primitive** | Radix UI (`@radix-ui/react-dialog`) | MIT | Call a Friend modal & Question Bank Admin modal | Styled with broadcast acoustic panel borders (`#0d1b45`), modal backdrop blur, and accessible focus trapping |
| **Accessible Tabs Primitive** | Radix UI (`@radix-ui/react-tabs`) | MIT | 4-Group contestant roster navigation in Host Studio | Formatted into high-density broadcast group selectors with live completion progress telemetry |
| **Accessible Tooltip Primitive** | Radix UI (`@radix-ui/react-tooltip`) | MIT | Soundboard and control action hints for the host | Replaced default black tooltips with broadcast gold border cards showing keyboard shortcuts |
| **Accessible Slider Primitive** | Radix UI (`@radix-ui/react-slider`) | MIT | Master volume and stage audio mix controls on host dashboard | Custom metallic thumb with gold track indicator |
| **Motion Micro-Interactions** | Motion for React (`framer-motion`) | MIT | Option selection springs, safe haven pulse, and ladder step transitions | Replaced arbitrary CSS bounces with physics-based spring curves (stiffness: 400, damping: 25) |
| **Cinematic Timeline Animations** | GSAP 3.x (`gsap`) | Standard / GreenSock | Question reveal sequence, answer lock tension, and grand winner celebration | Programmatic keyframe timeline controlling SVG stage beams and audio sync |
| **Icon System** | Lucide React (`lucide-react`) | ISC / MIT | Consistent 16px/20px geometric telemetry icons | Standardized 1.75 stroke-width across radio, volume, trophy, timer, phone, and users |
| **Celebration Confetti** | Canvas-Confetti (`canvas-confetti`) | ISC | Grand winner ceremony and tournament podium finale | Customized color palette to broadcast golds (`#f59e0b`, `#eab308`), cyan (`#38bdf8`), and emerald (`#10b981`) |

---

### 2. DETAILED RESOURCE CITATIONS

1. **21st.dev**
   - *URL*: https://21st.dev
   - *Components Researched*:
     - Spotlight Card by Julien Thibeaut (MIT)
     - Reorder List with Keyboard Accessible Drag-and-Drop (MIT)
     - Circular Countdown Timer with SVG Stroke-Dashoffset (MIT)
   - *Modifications*: Rebuilt with custom metallic SVG borders and television broadcast palette.

2. **Radix UI**
   - *URL*: https://www.radix-ui.com/primitives
   - *Packages*: `@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `@radix-ui/react-tooltip`, `@radix-ui/react-slider`
   - *License*: MIT
   - *Modifications*: Unstyled primitives encapsulated into reusable broadcast UI components.

3. **React Bits**
   - *URL*: https://reactbits.dev
   - *Patterns Researched*:
     - Spotlight Card border proximity glow
     - Grid Motion and Lightfall stage ambient reflections
   - *Modifications*: Converted into SVG stage floor concentric rings and sweeping theatrical spotlights.

4. **dnd-kit**
   - *URL*: https://dndkit.com
   - *Packages*: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
   - *License*: MIT
   - *Modifications*: Implemented in `FFFOrderBoard.tsx` with up/down touch buttons and drag sensors for instant, zero-delay answer submission.

5. **GSAP (GreenSock Animation Platform)**
   - *URL*: https://gsap.com
   - *Package*: `gsap`
   - *License*: Standard GreenSock
   - *Modifications*: Orchestrates the 3-beat strobe answer reveal sequence and FFF dramatic winner spotlight.
