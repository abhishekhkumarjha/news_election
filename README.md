# PolitIQ Media

Political intelligence, election analytics and public-opinion insights for newsrooms.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # assistant answers + data invariants (vitest)
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/
npm run data       # regenerate public/data/*.json from lok_sabha_dataset/ (Python 3, stdlib only)
```

Routes: `/` landing · `/signin` sign-in (demo, any input) · `/app/*` dashboard (12 modules plus
Data & Sources). Unknown paths show a 404 page. Seats and people can be linked directly:
`/app/constituencies?seat=uttar-pradesh-amethi`, `/app/candidates?q=Smriti%20Irani`.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · Recharts (line/area/bar) ·
ECharts (network graph, treemap, heatmaps, calendar) · custom SVG India map · Lucide icons ·
Geist / Manrope / Geist Mono · Vitest.

## Election data pipeline

`scripts/build_data.py` reads `lok_sabha_dataset/lok_sabha_elections.db` and writes:

| File | Contents |
|---|---|
| `public/data/national.json` | Seats and vote share by party, all 18 general elections 1951–2024 |
| `public/data/seats-2024.json` | All 543 seats of 2024: candidates, votes, margin, verification status, history 2009–2019 |
| `public/data/people.json` | Winners and runners-up 2009–2024 (3,431 people), joined by name within a state |
| `public/data/provenance.json` | Sources, licences, coverage, fuzzy seat matches (shown on the Data & Sources page) |

The script **fails the build** if the database disagrees with official tallies: 2024 party seats,
543 seats, Surat as the only uncontested seat, 2009–2019 BJP/INC seats, the 2024 state table in
`src/data/elections.ts`, unique seat ids and constituency numbers. The JSON is committed, so
deploys don't need Python or the 57 MB database; rerun `npm run data` when the dataset changes.

Known limits, also shown in the app:

- **Licence:** every source in the dataset is marked *not cleared for commercial use without
  independent verification against official ECI reports*. Clear this before broadcast or paid use.
- 1951–52 and 1957 coverage is incomplete in the source (401 and 403 winners).
- 2014 vote share computed from candidate rows (BJP 31.0%, INC 19.31%) is slightly below the
  ECI-quoted figures (31.34%, 19.52%).
- Seat history is matched by constituency name (70 spelling variants matched fuzzily, all reviewed).
  Assam and J&K were re-delimited before 2024, so their earlier results cover different areas;
  those seats are flagged.
- Candidate records are joined by exact name within a state, so namesakes merge and spelling
  variants split.

## Data provenance in the UI

Every panel carries a source tag.

| Tag | Meaning |
|---|---|
| **ECI** | Official 2024 state/party table and 2004–2024 national turnout (`src/data/elections.ts`) |
| **Dataset** | Generated from the Lok Sabha database (`public/data/*.json`) |
| **Demo data** | Synthetic, seeded values: sentiment, topics, news, surveys, misinformation. Outlets are fictional (`src/data/demo.ts`) |

The AI Research Assistant is deterministic (`src/lib/assistant.ts`): it matches a question to a
seat, person, state or election and answers with exact figures and a source tag. No language model
is called and nothing leaves the browser.

State boundaries come from `udit-001/india-maps-data`, dissolved to 36 states/UTs and simplified
with mapshaper → `src/data/india-states.json`.

## Election Forecast

`/app/forecast` runs a seat-level Monte Carlo simulation (`src/lib/forecast.ts`, 1,500 runs in the browser):

1. **Baseline:** every 2024 seat, candidate by candidate, with alliances at their 2024 composition.
2. **Swing:** the NDA-minus-INDIA lead moves by the sum of the signals switched on: opinion polls
   (recency-weighted average versus 2024), social sentiment (change in the BJP–INC net-sentiment gap ×
   a user weight), and manual national and regional swings.
3. **Uncertainty:** national, state and seat errors sized from how the BJP–INC lead actually moved
   between 2009 and 2024 (`public/data/forecast.json`, built by `npm run data`). With polls on, the
   national error falls to an assumed ±4 points.

The page also shows a back-test. Given the actual state swing, this method called 69–77% of seats
correctly in 2014–2024; "last winner holds" managed 41–66%. **On this workspace the polls and
social-sentiment feeds are demonstration data.** Connect real sources (a poll aggregator and a
social-listening API) in `src/data/demo.ts` → `SURVEY_WAVES` / `SENTIMENT_DAYS` before using them.

## Deploy

The build is a static site in `dist/`. Client-side routes need an SPA fallback; `/data/*` must
return a real 404 when a file is missing (the app also detects an HTML fallback and reports it).

- **Vercel:** `vercel.json` (rewrites, security headers, caching).
- **Netlify / Cloudflare Pages:** `public/_redirects`.
- **Docker:** `docker build -t politiq . && docker run -p 8080:8080 politiq`. This runs the tests and
  build, then serves with nginx (`deploy/nginx.conf`, headers in `deploy/security-headers.conf`).

The Content-Security-Policy is `default-src 'self'` with inline styles allowed for chart libraries.
Fonts ship as files, never `data:` URLs, so the policy holds. A render error in one module is
contained by an error boundary, and a stale chunk after a redeploy prompts a reload.

## Structure

```
scripts/          build_data.py (database → public/data/*.json, with validations)
public/data/      generated election data
deploy/           nginx config and security headers
src/
  app/            AppShell (sidebar, top bar, search palette), nav config
  components/     ui primitives, IndiaMap, Hemicycle, EChart wrapper, SeatCard, DataGate, ErrorBoundary
  data/           elections.ts (official), demo.ts (synthetic), india-states.json
  lib/            data loading, assistant engine, theme tokens, geo projection, filter context
  pages/          Landing, SignIn, NotFound, modules/* (one file per dashboard module)
  __tests__/      vitest suites
```

The party colour order in `src/lib/theme.ts` was validated for colour-blind separation on the
dark chart surface; keep the order if you add parties, and fold extras into “Others”.
