# Methodology

INCI Lens is a deterministic, evidence-linked screening system with optional OCR and AI explanation. AI does not decide the score or verdict.

## Pipeline

1. Parse comma, semicolon or line-separated INCI text while preserving parentheses.
2. Normalize case, whitespace, a printed percentage and a parenthetical synonym.
3. Match exact reviewed names and aliases; unmatched ingredients stay unknown.
4. Apply a baseline concern level (0-3), selected skin-profile adjustments and leave-on contact, capped at 4.
5. Produce coverage, rankings, score and an explained verdict.

## Categories

- Level 0-1: lower concern in this screen
- Level 2-3: use with caution
- Level 4: not recommended for the selected profile
- No match: unknown, never treated as safe

## Score

```text
score = round(100
  - average personalized level × 18
  - maximum personalized level × 5
  - min(20, unknown count × 3))
```

The score is clamped to 0-100. It is a transparent prioritization heuristic, not “percent safe” or a clinical probability.

## Verdict order

1. No known ingredients or coverage below 50%: unable to assess confidently.
2. Any level-4 match: not recommended for your profile.
3. Any level-2/3 match: use with caution.
4. Otherwise: likely compatible with your profile.

“Likely compatible” means only that no major concern was found among recognized ingredients for the selected profile.

## Limitations

The label does not provide exact concentration, pH, impurities, ingredient interactions, manufacturing quality, frequency of use or a person's future reaction. The starter dataset is not comprehensive. Regional restrictions differ. Pregnancy flags prompt clinician discussion rather than providing clearance. Function sources such as CosIng are not finished-product safety endorsements.
