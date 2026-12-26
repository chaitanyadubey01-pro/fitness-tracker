# FITNESS TRACKER — Hybrid Performance System

A personal hybrid fitness management web application built from the **7Day_Hybrid_Training_Tracker.xlsx** workbook, combining outdoor cardio tracking, gym strength training, interactive 3D anatomy visualization, animated exercise demonstrations, daily checklists, weekly/monthly analytics, a 12-week progressive roadmap, and persistent IndexedDB storage.

---

## Key Features

- **10 Integrated Pages** (collapsible desktop sidebar + responsive mobile drawer):
  1. **Dashboard** — Today's overview with Start Workout action, animated 3D Activity Rings, Weekly KPIs (Cardio /4, Gym /3, Consistency %, Running Distance), Strength Summary, Recovery Indicators, recovery-aware readiness guidance, interactive 3D Target Muscle Map (*Today's Focus* / *Week Trained*), 7-day strip, weekly achievement note, and recent workout history.
  2. **Weekly Planner** — Complete 7-day hybrid split (Mon–Sun) with active week selector and detailed phase-by-phase daily schedules.
  3. **Gym Workouts** — Full-body routines **A** (11 exercises), **B** (11 exercises), and **C** (12 exercises) with compact animated exercise demonstrations, Watch Demo modal, completion checkboxes, Primary/Secondary muscle pills, editable set logs, and last-recorded performance recall.
  4. **Outdoor Cardio** — All 4 routines (Steady-State Jog/Walk, Walk-Jog Intervals, Progressive Running, Easy Recovery Walk), live Session Stopwatch with **Jog/Run vs. Walk** split accumulation, honest manual distance entry, editable cardio history, separated Cool-Down & Stretching steps, and conditional Week 5+ optional sprint notice.
  5. **3D Muscle Explorer** — Sculpted lofted 3D anatomy model with smooth spherical camera transitions (**Front / Back / Left / Right / Reset**), touch/mouse 360° orbit, hover tooltips, toggleable muscle labels, **Activate by Exercise** selector, inline demonstration preview, **Weekly Training Coverage** stats, full 22-row Sheet 5 table, and interactive **2D SVG anatomical fallback**.
  6. **Daily Workout Tracker** — Live **Active Workout Runner** (**Start / Pause / Resume / Finish / Cancel**, elapsed timer, rest timer, current exercise spotlight, completed/remaining counters) plus checklist with compact exercise demos, inline Weight/Sets/Reps logging, and end-of-session completion summary.
  7. **Progress Analytics** — **Weekly / Monthly** filter, exercise progression selector, **7 interactive Recharts visualizations**, **7 consistency achievements**, Sheet 10 Monthly Dashboard table, and Sheet 7 tracking schemas.
  8. **12-Week Program** — Interactive 12-week roadmap across **Foundation (1–4)**, **Build (5–8)**, **Performance (9–12)**, Deload weeks (**4, 8, 12**), and the single-variable Golden Rule.
  9. **Warm-up & Recovery** — All 24 drills across 10 categories with daily completion tracking, drill timer launcher, daily recovery check-in, and recovery-aware session recommendations.
  10. **Settings** — Athlete profile, kg/lb & km/mi units, active week switcher, **IndexedDB** status badge, Supabase-ready repository endpoint placeholder, **Export/Import JSON & CSV**, optional sample preview loader, data reset, and 10/10 worksheet catalog.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 5, Tailwind CSS 3
- **3D Visualization:** Three.js, React Three Fiber, Drei (lazy-loaded with 2D SVG fallback)
- **Motion & Charts:** Framer Motion, Recharts, Lucide React
- **Exercise Demos:** Original articulated kinematic SVG animations covering **34 / 34** gym exercises (`src/data/exerciseDemos.ts`)
- **Persistence:** IndexedDB (`fitness_tracker_db`) with `localStorage` backup mirror and JSON/CSV export/import

---

## Running Locally

### Prerequisites
- Node.js 18+ (LTS recommended)

### Install & Start Development Server
```bash
npm install
npm run dev
```
Open `http://localhost:5173/` in your browser.

*(On Windows PowerShell if `.ps1` scripts are restricted, run `npm.cmd install` and `npm.cmd run dev`.)*

---

## Building & Deploying

### Production Build
```bash
npm run build
```
Output is generated in `dist/` with lazy-loaded 3D chunks (`ActivityRings3D`, `AnatomyScene`).

### Preview Production Build Locally
```bash
npm run preview
```

### Deployment Options
Because this app is a static client-side SPA with zero required backend:
- **Vercel:** Import repository → Framework preset `Vite` → Build command `npm run build` → Output directory `dist`.
- **Netlify:** Build command `npm run build` → Publish directory `dist`.
- **GitHub Pages / Cloudflare Pages / Static Host:** Upload the contents of `dist/`.

---

## Project Architecture

```text
src/
├── components/   # Reusable UI, charts, timers, checklists, demo players, error boundaries
├── data/
│   ├── workbook/ # Dedicated modules for all 10 Excel worksheets (sheets 01–10)
│   ├── exerciseDemos.ts    # Centralized demos, breathing cues, tips for all 34 exercises
│   ├── safetyGuidelines.ts # Beginner training safety policy
│   ├── selectors.ts        # Normalized relational query helpers
│   └── workbookData.ts     # Central barrel export
├── hooks/        # useFitnessStore (IndexedDB state), useTimer, useMediaQuery
├── pages/        # All 10 working application pages
├── styles/       # Dark sports-tech design tokens & glassmorphism utilities
├── three/        # Procedural lofted 3D anatomy model, ActivityRings3D, CameraRig
├── types/        # Strict TypeScript interfaces
└── utilities/    # IndexedDB, localStorage adapter, CSV export/import, analytics, achievements, WebGL
```

---

## Beginner Safety Principles
- No maximal (1RM) lifting prescriptions.
- No compulsory sprint sessions (Week 5+ optional only after 4+ weeks consistent jogging).
- Low-intensity active recovery on Sunday (RPE 3–4) and Deload weeks at Weeks 4, 8, and 12.
- Single-variable progression rule (never increase weight, reps, duration, and distance together).
- Poor recovery check-ins automatically recommend a lighter session or recovery activity.
- Explicit reminder to stop immediately if experiencing sharp pain, dizziness, or unusual symptoms.

---

## Known Limitations
- **Manual Cardio Distance:** Outdoor cardio intentionally uses a live stopwatch + manual distance entry rather than claiming GPS tracking without location permissions or mapping infrastructure.
- **Local-First Storage:** Data is stored locally in the browser's IndexedDB (per device/browser). Use **Settings → Export JSON / Export CSV** to back up or transfer history. A clean repository seam (`src/utilities/indexedDb.ts` & `storage.ts`) is prepared for future Supabase cloud sync.
- **Stylized 3D Anatomy & Kinematic Demos:** Both the 3D human body and the 34 exercise animations are original procedural/vector visualizations optimized for zero broken links, offline reliability, and mobile performance rather than medical-grade scans or live-action video.
