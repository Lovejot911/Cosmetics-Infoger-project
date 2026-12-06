# INCI Lens

An explainable cosmetic ingredient analyzer that screens an INCI label against a user's skin profile.

## What the updated version does

- Accepts a pasted ingredient list or reads a label image with browser-side OCR.
- Collects product use (leave-on/rinse-off), skin type and optional sensitivity context.
- Matches exact ingredient names and reviewed aliases against 84 starter records.
- Produces one of four overall results:
  - **Likely compatible with your profile**
  - **Use with caution**
  - **Not recommended for your profile**
  - **Unable to assess confidently**
- Gives a 0-100 screening score and a plain-language explanation.
- Identifies the lowest-concern and most-concerning recognized ingredients.
- Explains each ingredient's role, baseline concern and profile-specific reason.
- Refuses to label unknown ingredients safe; low dataset coverage blocks a confident verdict.
- Supports JSON export, Print / Save as PDF, optional MongoDB cloud reports and optional Gemini explanations.

## Important scientific scope

This is an educational, deterministic screening engine—not a clinical safety certification or a trained toxicity prediction model. An ingredient label does not reveal exact concentration, pH, impurities, interactions, manufacturing quality or a person's future reaction. The score is a transparent prioritization heuristic, not a probability of harm.

The optional AI feature only explains the deterministic report. It does not create or override the verdict.

## Run locally

Requires Node.js 22 or newer.

```bash
npm ci
npm test
npm run dev
```

Open `http://localhost:5173`.

To test Vercel serverless APIs locally, install the Vercel CLI, copy `.env.example` to `.env.local`, add your own credentials and run `vercel dev`. Local analysis, the reference library, OCR and downloads work without backend credentials.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/` | Responsive frontend and result UI |
| `lib/analyze.js` | Parser, matching, personalization, scoring and verdict logic |
| `data/ingredients.js` | Reviewed starter records and evidence links |
| `api/` | Vercel functions for analysis, reports and optional AI |
| `tests/` | Engine and API contract tests |
| `docs/` | Methodology and deployment notes |
| `public/` | Static image assets |

## How scoring works

Each recognized ingredient starts with a documented concern level from 0 to 3. Relevant profile signals and longer leave-on contact can raise the level, capped at 4.

| Personalized level | Ingredient display |
| --- | --- |
| 0-1 | Lower concern |
| 2-3 | Use with caution |
| 4 | Not recommended |
| no match | Unknown |

The overall score combines average recognized concern, the strongest concern and a limited unknown-ingredient penalty. A single level-4 match produces “Not recommended for your profile.” Any level-2/3 match produces “Use with caution.” Fewer than 50% recognized ingredients produces “Unable to assess confidently.” See [docs/METHODOLOGY.md](docs/METHODOLOGY.md) for formulas and limitations.

## Environment variables

| Variable | Required for |
| --- | --- |
| `MONGODB_URI` | Cloud reports and AI quota/cache |
| `MONGODB_DB` | Optional database name; defaults to `inci_lens` |
| `GEMINI_API_KEY` | Optional Gemini explanation |
| `GEMINI_MODEL` | Optional model override |
| `AI_ACCESS_CODE` | Shared access code for AI requests |
| `AI_DAILY_LIMIT` | Global uncached requests per UTC day (default 30, max 100) |

Never commit `.env.local` or real credentials.

## Deploy to Vercel

1. Push this folder to GitHub.
2. Import the repository in Vercel.
3. Keep the detected Vite settings; `vercel.json` already defines the build output and API behavior.
4. Add only the environment variables for cloud save / AI features you want.
5. Deploy.

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for more detail.

## Verified status

- `npm test`: 15/15 tests passing.
- `npm run build`: production build passing.
- Desktop and 390px mobile layouts checked in a real browser.
- Sample personalized analysis checked end-to-end.

Live MongoDB and Gemini calls require your own credentials and were not exercised.

## Evidence links

- [FDA: Allergens in Cosmetics](https://www.fda.gov/cosmetics/cosmetic-ingredients/allergens-cosmetics)
- [FDA: Fragrances in Cosmetics](https://www.fda.gov/cosmetics/cosmetic-ingredients/fragrances-cosmetics)
- [FDA: Alpha Hydroxy Acids](https://www.fda.gov/cosmetics/cosmetic-ingredients/alpha-hydroxy-acids)
- [FDA: Beta Hydroxy Acids](https://www.fda.gov/cosmetics/cosmetic-ingredients/beta-hydroxy-acids)
- [European Commission: CosIng](https://single-market-economy.ec.europa.eu/sectors/cosmetics/cosmetic-ingredient-database_en)
- [Cosmetic Ingredient Review](https://www.cir-safety.org/ingredients)

CosIng supplies ingredient identity and function context; a listing there is not a safety endorsement. Expand and independently review the starter dataset before presenting this project as comprehensive.
