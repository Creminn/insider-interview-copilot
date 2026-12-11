# Insider One Interview Copilot (merged demo)

> **Demo project, not an official Insider One product.** Pitch figures in `src/data/insiderFacts.ts` are dummy values, and all sample candidates are fictional. Turkish setup guide: [KURULUM.md](KURULUM.md).

One app built from the three AI Studio versions (see `../MERGE_ANALYSIS.md`):

| Area | Comes from |
|---|---|
| Shell: dossier, LinkedIn simulation + copilot sidebar, open roles | Interview Copilot (v3) |
| Look & feel, web-research brief engine, history, prompt editor | Call Prep Agent (v1) |
| Pitch Insider, live interview (Meet simulation, dictation, follow-ups, STAR, scorecard) | InterviewerPilot (v2) |

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Without an API key the app runs in **offline demo mode**: prepared briefs (if generated) and offline templates.

### Enable live AI

1. Create `app/.env.local`:
   ```
   GEMINI_API_KEY="your key"
   # optional: GEMINI_MODEL="gemini-3.8-flash"
   ```
2. Restart `npm run dev`. The header badge switches to **Live AI**.
3. Pre-generate the demo briefs (about 20–40 s per candidate):
   ```bash
   npm run prepare-demo
   ```
   They are saved to `src/data/cachedBriefs.json` and open instantly during the demo. "Regenerate live" always produces a fresh one.

## Demo data you may want to edit

- `src/data/insiderFacts.ts`: **dummy** Insider One figures used by the pitch. Replace before any external use.
- `src/data/sampleCandidates.ts`: the 7 sample candidates.
- `src/data/sampleAnswers.ts`: what candidates "say" in the live interview simulation.
- `data/lever-snapshot.json`: last successful Lever jobs fetch, used when offline.

## Where things persist (browser localStorage)

Brief history, per-candidate notes, imported candidates, custom prompt, interview length, live interview sessions.
