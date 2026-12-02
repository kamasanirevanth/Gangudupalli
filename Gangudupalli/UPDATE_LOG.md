# Update Log — Gangudupalli Gram Panchayat Portal

## [v2.0.0] — TypeScript (.tsx) Architecture & Telugu Heritage Overhaul

### Requirement Traceability Matrix
| ID | Requirement | Implementation | Target Files | Status |
| :--- | :--- | :--- | :--- | :--- |
| REQ-01 | Refactor legacy HTML into modular `.tsx` files | Migrated `index.html`, `EnTel.html`, `people-rep.html`, `404.html` into Vite + React 18 + strict TypeScript | `src/App.tsx`, `src/pages/*.tsx`, `src/types/panchayat.ts` | Completed |
| REQ-02 | Cross-OS smooth performance (iOS, Android, Windows, macOS, Linux) | Lazy route code-splitting, zero-dependency SVG chart (removed CDN Chart.js), `100dvh`, iOS `safe-area-inset`, `>=44px` touch targets, `prefers-reduced-motion` | `src/index.css`, `src/components/DonutChart.tsx`, `src/components/HeritageNavbar.tsx` | Completed |
| REQ-03 | Unified responsive UI/UX across all screen sizes | Adaptive CSS grids (320px–4K), desktop top navigation + ergonomic mobile bottom tab bar, consistent modal sheets | `src/components/HeritageNavbar.tsx`, `src/pages/*.tsx` | Completed |
| REQ-04 | Intuitive micro-interactions | Spring-like hover/tap elevation, interactive SVG slice highlight, copy-number toasts, brass nameplate badges, fact-stepper button | `src/index.css`, `src/context/AppContext.tsx`, `src/pages/*.tsx` | Completed |
| REQ-05 | Ping-based progress bar with Telugu Panchayat Raj Act facts | Live round-trip latency probe (`performance.now()` + `navigator.connection` fallback), adaptive progress easing, 8 curated Telugu PR Act facts with manual next-fact control | `src/hooks/useNetworkPing.ts`, `src/components/TeluguPingLoader.tsx`, `src/data/panchayatFactsTe.ts` | Completed |
| REQ-06 | Telugu Village Culture & Heritage UI/UX | Pasupu/Kumkuma/Paddy/Limestone palette, Muggu dot-pattern canvas, Mamidaku Toranam top ribbon, `Noto Sans Telugu` + `Mallanna` typography, dedicated Village Heritage page | `index.html`, `src/index.css`, `src/pages/VillageHeritage.tsx` | Completed |
| REQ-07 | Fix missing CI/CD & citizen features | Added `package.json` & `firebase.json` for GitHub Actions Firebase deploy, CSV voucher export, unified bilingual officer API, AP Holidays, Job Charts, PGRS/108/112 helplines | `package.json`, `firebase.json`, `src/pages/FundsDashboard.tsx`, `src/pages/SecretariatStaff.tsx` | Completed |
| REQ-08 | Remove redundant/stale legacy HTML duplicates | Consolidated `GeminiUI*.html`, `TeEn.html`, `home/index.html`, `Fund Utilization.html` into SPA routes | Repository cleanup checklist | Ready to Apply |

### Next Suggested Milestones (v2.1.0)
- Add `vite-plugin-pwa` for installable home-screen icon & full offline caching in low-signal areas.
- Add Telugu Web Speech API (`speechSynthesis`) read-aloud toggle on Fund & Heritage cards for senior citizens.
- Add FY 2026-2027 JSON dataset and 2026 AP Government Gazette holiday list once published.