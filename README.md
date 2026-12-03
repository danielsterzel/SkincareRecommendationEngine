# Aurelia: Skincare Recommendation Engine

Aurelia turns a plain-language description of someone's skin into a personalised, evidence-backed skincare routine.

The user writes how their skin looks and feels in their own words. Aurelia works out their concerns, goals, sensitivity and allergens, then recommends products and builds a morning and evening routine.

> **Status:** active development. The source code is private. This repository contains the project overview, measured results, and the public ingredient knowledge graph.

---

![Aurelia landing page](screenshots/landing1.webp)

---

## What it does

- **Free-text skin analysis:** the user describes their skin in their own words, with no long questionnaire.
- **Personalised ranking:** products are matched to the user's concerns, skin type and sensitivity.
- **Safety first:** allergens, previous bad reactions and potentially irritating actives are taken into account.
- **Morning / evening routine:** recommendations are arranged into a ready-to-use routine.
- **Explainable results:** every product comes with the reasons it was recommended.
- **Skin Space:** a personal dashboard with the user's skin profile and routine.

![How it works](screenshots/landing2.webp)

---

## App walkthrough

### 1. Tell us about your skin
![Questionnaire](screenshots/questionnaire.png)

### 2. Check the analysis
Aurelia summarises what it understood: concerns, ingredients to avoid, and the current routine. The user confirms it or corrects it.

![Analysis summary](screenshots/analysis1.png)

![Analysis details](screenshots/analysis2.png)

### 3. Get a ready-to-use routine
![Morning routine](screenshots/routine.png)

---

## Tech overview

| Area | Technologies |
|---|---|
| Backend | Python, FastAPI, Pydantic, async PostgreSQL, Alembic |
| Knowledge graph | Neo4j |
| AI | LLM-based structured extraction, LLM-as-a-Judge evaluation |
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Auth | JWT (RS256), Argon2 password hashing |

---

## Ingredient knowledge graph

The core of Aurelia's knowledge is a hand-curated graph of cosmetic ingredients. Every effect in it is backed by scientific literature.

The graph is published in this repository: [`graph.json`](graph.json). A detailed description of every field is in [`Details-to-edges-json.md`](Details-to-edges-json.md).

| Metric | Value |
|---|---|
| Ingredients | 24 |
| Fully reviewed ingredients | 19 |
| Documented beneficial effects | 62 |
| Documented adverse effects | 29 |
| Effects marked as `verified` | 88 / 91 (97%) |
| Ingredient interactions | 3 |
| Contraindications | 1 |

For each ingredient, the graph describes:
- which skin concerns it helps with, and which benefits were observed,
- which side effects it may cause,
- how it interacts with other ingredients or ingredient families,
- when it should not be used,
- the source papers, a short piece of evidence, and the verification status for every claim.

Ingredient families covered include retinoids, peptides, AHA / BHA acids, azelaic acid, niacinamide, vitamin C, humectants, emollients and barrier lipids.

Each source was researched and every inclusion and classification decision was made manually by the author.

### Ingredient library

The knowledge behind Aurelia is also available to users as an interactive ingredient library.

![Ingredient library](screenshots/ingredients1.webp)

![Ingredient details](screenshots/ingredients2.webp)

### What's next

The recommendation engine is being migrated from its baseline scoring model to a **new decision model built on the ingredient knowledge graph**. Recommendations will then rest on scientific evidence about ingredients rather than on manufacturer claims.

---

## Results

### Evaluation scale

| Mark | Meaning |
|---|---|
| 2 | Relevant to the problem and introduces no conflicting ingredients |
| 1 | Relevant but introduces conflicting ingredients, or supports the concern only indirectly |
| 0 | Not relevant |

### LLM-as-a-Judge: run of 2026-11-25

Recommendations are evaluated automatically by a separate LLM judge in two steps:
1. **Extraction:** how well the user's skin profile was understood from their text.
2. **Products:** each recommended product is scored on the 0 / 1 / 2 scale.

Pipeline model: GPT-5.4 mini · Judge model: Claude Haiku 5.5 · 3 test cases

| Case | Extraction score | Extraction match | Products 2 / 1 / 0 | Judge tokens (in / out) | Judge latency |
|---|---|---|---|---|---|
| Redness + dryness after actives | 1 | 62% | 2 / 6 / 2 | 6821 / 3513 | 18.6 s |
| Post-acne marks + uneven tone | 2 | 88% | 5 / 5 / 0 | 7664 / 4808 | 22.0 s |
| Clogged pores + breakouts | 1 | 72% | 5 / 5 / 0 | 6120 / 3712 | 17.5 s |

| Summary | Value |
|---|---|
| Average extraction match | 74% |
| Products scored 2 (fully relevant) | 12 / 30 (40%) |
| Products scored 1 or 2 (relevant) | 28 / 30 (93%) |
| Products scored 0 (not relevant) | 2 / 30 (7%) |
| Total judge cost | ≈ $0.01 |

### Example recommendations

**Clogged pores + acne**

> The worst area is probably my forehead. I have these small bumps under the skin that I can't really pop. Every now and then, I also get a painful pimple along my jawline. My oily T-zone doesn't bother me nearly as much as the fact that my pores look clogged. I'm not really aiming for glass skin, I'd just prefer fewer unexpected breakouts.

Latency: 33.0 s (analysis) + 3.1 s (ranking)

| Recommended product | Score |
|---|---|
| The Ordinary Niacinamide 10% + Zinc 1% | 0.604 |
| The Ordinary Sulfur 10% Powder-to-Cream Concentrate | 0.604 |
| The Ordinary Salicylic Acid 2% Anhydrous Solution | 0.396 |
| The Ordinary Salicylic Acid 2% Solution | 0.396 |
| CeraVe Blemish Clay-to-Foam Cleanser | 0.396 |

**Eye area**

> I have dark circles under my eyes even when I get enough sleep. In the morning, I also experience puffiness that only goes away after a few hours. I haven't noticed any wrinkles, though, and they aren't my priority.

Latency: 2.9 s (analysis) + 1.7 s (ranking)

| Recommended product | Score |
|---|---|
| The Ordinary Caffeine Solution 5% + EGCG Eye Serum | 0.813 |
| The Ordinary Multi-Peptide Eye Serum | 0.813 |

### Known issues found by evaluation

- Duplicate products can appear in one ranking.
- Some products meant for another body area (lips, eyes, body) appear for facial concerns.
- Exfoliating acids were recommended to a user who had stopped using acids.

These issues are being addressed by the new knowledge-graph-based decision model.

---

## Roadmap

- [x] Free-text skin analysis
- [x] Personalised product ranking and morning / evening routine
- [x] Automated LLM-as-a-Judge evaluation
- [x] Ingredient knowledge graph with scientific sources
- [ ] Decision model based on the knowledge graph *(in progress)*
- [ ] Replacing the hosted LLM with a locally running fine-tuned model
- [ ] Skin analysis from photos
- [ ] Review of the knowledge graph by a dermatologist

---

## Limitations

Skincare research is hard to turn into certainties. Studies differ in sample size, placebo groups, concentrations, formulations, and participants' age and sex, and they often contradict each other. Aurelia only uses effects that are backed by published sources, but it is **not medical advice** and does not diagnose skin conditions.

As of 01.12.2026, the information has not yet been reviewed by a dermatologist. This review is planned.

---

## License

Copyright (c) 2026 Daniel Sterzel. **All rights reserved.**

This repository, including the knowledge graph data, may not be used, copied, modified or distributed without prior written permission from the author. See [LICENSE](LICENSE).
