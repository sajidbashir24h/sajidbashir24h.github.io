---
title: "EcoNudge Sustainable Fashion Recommender System with Multi-Objective Reranking"
project_id: "econudge-sustainable-fashion-recommender"
seo_title: "EcoNudge Sustainable Fashion Recommender"
date: 2026-07-08
description: "A featured TU Wien RecSys project balancing relevance, business value, sustainability, and explainability in a Streamlit fashion recommender."
categories: ["Decision Intelligence"]
category_slug: "decision-intelligence"
technologies: ["Python", "Streamlit", "Pandas", "NumPy", "Scikit-learn", "SciPy", "Plotly", "PyArrow", "TF-IDF", "SVD", "Cosine Similarity", "Gemma", "Gemini", "Pytest"]
industries: ["Fashion E-Commerce", "Recommender Systems", "Sustainable Commerce", "Retail Analytics", "Responsible AI"]
capabilities: ["Multi-Objective Reranking", "Sustainable Recommendations", "Collaborative Filtering", "Matrix Factorization", "Cold-Start Fallback", "Explainable AI", "Evaluation Pipelines", "Interactive Decision Support"]
tags: ["sustainable recommender system", "multi-objective reranking", "fashion AI", "responsible recommendations", "Streamlit dashboard", "RecSys", "SDG 12", "explainable AI"]
featured: true
focus: "Sustainable multi-objective recommendation"
evidence: "Public GitHub repository, final report, notebooks, tests, Streamlit demo, evaluation JSON exports, report figures, and live demo bundle"
canonical_path: "/architectures/decision-intelligence/econudge-sustainable-fashion-recommender/"
github_url: "https://github.com/TuWienProjects/tuw-cdl-sustainable-recsys"
live_app_url: "https://econudgelivedemo-sajidbashir24h.streamlit.app/"
presentation_url: "media/econudge-sustainable-recsys-presentation.pdf"
report_url: "media/econudge-final-report.pdf"
---

> **Confidentiality notice:** This is a public academic TU Wien RecSys project. The public repository, live Streamlit demo, presentation link, report-level metrics, and project architecture are referenced directly; local filesystem paths, raw dataset files, generated model binaries, logs, credentials, API keys, and private runtime artifacts are excluded.

{{< econudge-master-showcase >}}

## Executive summary

EcoNudge is a sustainable recommender-system project for fashion e-commerce. It was built around a practical question:

> Can a recommender system preserve user relevance while also making business and sustainability trade-offs visible?

The project does not treat sustainability as a decorative label. It implements a ranking architecture where a baseline recommender first generates candidate items, then a strategy-aware reranking layer adjusts the final top-K list using explicit levers:

- Deadstock Savior;
- Margin UpSell;
- Return Killer;
- Logistics Bundler;
- Loyalty Multiplier.

The result is a production-style research artifact: data engineering notebooks, baseline models, sustainable reranking logic, evaluation exports, test coverage, final report, and a public Streamlit control-room demo.

Primary links:

- [Launch the live EcoNudge demo](https://econudgelivedemo-sajidbashir24h.streamlit.app/)
- [Open the public GitHub repository](https://github.com/TuWienProjects/tuw-cdl-sustainable-recsys)
- [View the project presentation](media/econudge-sustainable-recsys-presentation.pdf)
- [Read the final report](media/econudge-final-report.pdf)

{{< econudge-process-atlas >}}

## Problem: recommenders optimize what is easiest to measure

Standard retail recommenders usually optimize short-term relevance signals: clicks, purchases, similarity, or conversion proxies.

That is useful, but incomplete. In fashion commerce it can create secondary problems:

- popular items get more exposure while long-tail inventory disappears;
- stale stock remains invisible until markdown pressure rises;
- return-risk signals are not part of ranking decisions;
- logistics burden is not visible to merchandisers;
- sustainability goals remain separate from the recommendation engine.

EcoNudge reframes this as a multi-objective decision-support problem. The goal is not to replace relevance. The goal is to make the ranking trade-off inspectable.

{{< econudge-ranking-lab >}}

## Dataset and reproducibility boundary

The project is based on the public H&M Personalized Fashion Recommendations dataset.

The public GitHub repository intentionally excludes heavy/raw assets:

- raw H&M CSV files;
- generated processed parquet files;
- trained model pickle files;
- large artifacts and logs.

That keeps the repository lightweight while preserving a reproducible structure. The README documents the expected dataset placement, one-click pipeline notebook, generated outputs, model artifacts, and evaluation exports.

## What we did step by step

The project was organized as a notebook-backed engineering workflow, not as one monolithic script.

### 1. Problem framing and success criteria

Notebook `01_EcoNudge_Main.ipynb` defined the problem, SDG 12 alignment, stakeholders, values, design tensions, scoring equation, evidence checklist, and interpretation protocol.

The key design decision was to keep three goals visible at once:

- user relevance;
- business performance;
- sustainability-aligned ranking pressure.

Success was therefore not defined as “highest accuracy only.” The project required a ranking that could be compared against a relevance baseline while also reporting coverage, novelty, diversity, and explanation behavior.

### 2. Raw data audit and feasibility analysis

Notebook `02_Data_Engineering.ipynb` began with a raw-data audit. The workflow checked expected raw files, previewed schemas, analyzed scale implications, and documented which sustainability strategies could be supported by available data versus which required proxy signals.

The audit separated what the data directly supported from what had to remain a proxy:

- transactions supported purchase behavior, recency, frequency, price, sales channel, and item activity;
- articles supported product text, product group, product type, and item-level metadata;
- customers supported limited profile and engagement signals;
- audited carbon, real inventory, verified return labels, and warehouse routing were not available, so they were not claimed as measured facts.

### 3. Sampling, shrinking, and split design

The data engineering notebook used a config-guided sampling design rather than loading everything blindly into memory.

The workflow:

- calculated feasibility for common local and cloud hardware profiles;
- sampled transactions while keeping referenced customers and articles coherent;
- checked transaction date coverage;
- derived exact referenced entities from the transaction sample;
- prepared chronological train/test splits for recommendation evaluation.

This matters because recommender experiments can look stronger than they are if train/test boundaries are careless. The project used a chronological split so evaluation better resembles the “recommend next items from earlier behavior” problem.

### 4. Data quality diagnosis

The pipeline inspected transactions, articles, and customers separately.

It checked missing values, duplicate rows, invalid fields, type readiness, article text availability, customer profile completeness, and downstream schema contracts. Missing article descriptions were remediated with a safe placeholder so the TF-IDF cold-start model could build a stable text corpus without crashing.

### 5. Feature engineering

The project engineered features at transaction, article, and customer levels.

| Feature | Purpose |
| --- | --- |
| `tx_recency_days` | recency-sensitive diagnostics |
| `tx_weekofyear`, `tx_month`, `tx_dayofweek` | temporal and seasonality slicing |
| `price_log1p` | stabilizes price scale |
| `item_tx_count` | item activity / popularity signal |
| `item_price_median` | margin-proxy foundation |
| `item_days_since_last_sale` | deadstock-proxy foundation |
| `return_risk_proxy` | behavioral and price-deviation return-risk proxy |
| `loyalty_proxy` | repeat and recency signal for loyalty contribution |
| `logistics_burden_proxy` | channel-derived logistics burden proxy |
| `eco_score` | normalized scalar proxy combining deadstock, margin, loyalty, return-risk, and popularity signals |

Article-level engineering produced `item_text`, novelty proxy, item-level eco score, margin tier proxy, article recency, transaction counts, weighted interaction summaries, return-risk means, and logistics-burden means.

Customer-level engineering produced region clusters, engagement proxy, loyalty proxy, sustainability-affinity proxy, customer recency, and value segments.

{{< econudge-code-window >}}

### 6. Modeling table assembly

The pipeline then assembled modeling tables:

| Modeling table | What it feeds |
| --- | --- |
| `interactions_processed.parquet` | interaction matrix and training backbone |
| `train.parquet` / `test.parquet` | chronological model training and evaluation |
| `item_features.parquet` | item context, strategy signals, cold-start corpus, explainability joins |
| `customers_modeling.parquet` | user context for loyalty and evaluation slices |
| `user_history_train.parquet` | runtime history and demo context |
| `rag_metadata.jsonl` | item metadata for explanation and retrieval-style context |

The exported artifacts were validated for presence, readability, schema contracts, leakage checks, and split quality.

## End-to-end architecture

{{< econudge-architecture-flow >}}

The architecture separates candidate generation from policy-aware reranking. That separation is the key design decision: base recommenders remain responsible for relevance, while the reranker makes sustainability and business strategy explicit.

## Technical modules

| Module | Responsibility |
| --- | --- |
| `data_factory.py` | Data preparation, validation reports, processed artifacts, notebook parity reports |
| `models.py` | Interaction matrix, SVD matrix factorization, item-item CF, cold-start TF-IDF, ranking metrics |
| `engines.py` | Strategy scoring, normalization, final score computation, recommendation bundles |
| `evaluation.py` | Precision, recall, NDCG, novelty, diversity, coverage, metric deltas, explainability proxies |
| `gemma_agent.py` | Optional local/API explanation generation with deterministic safe fallback |
| `app.py` | Streamlit control-room interface for tuning, comparison, diagnostics, and explanations |
| `tests/` | Tests for data factory, models, engines, evaluation, and Gemma fallback behavior |

## Ranking logic

EcoNudge uses a weighted scoring approach:

```text
final_score = w_baseline × baseline_relevance
            + Σ(w_strategy × normalized_strategy_signal)
```

If strategy weights sum to less than one, the remaining weight stays on baseline relevance. If strategy weights dominate, they are normalized so the final score remains interpretable.

This gives business users a visible control surface instead of hiding policy decisions inside a black-box ranking model.

## Strategy levers

| Strategy | What it tries to influence |
| --- | --- |
| Deadstock Savior | Increase exposure for older or under-exposed inventory |
| Margin UpSell | Prefer items with stronger margin proxy where appropriate |
| Return Killer | Reduce ranking pressure for items with higher return-risk proxy |
| Logistics Bundler | Account for logistics burden signal |
| Loyalty Multiplier | Use loyalty affinity as a ranking contribution |

The project is careful not to claim real-world sustainability impact from proxies alone. These are strategy-aware signals used for experimentation and decision-support, not audited carbon or lifecycle measurements.

## Modeling process

Notebook `03_Modeling.ipynb` implemented three recommendation paths.

### Use case 1: item-item collaborative filtering

The first baseline builds a user-item interaction matrix from `train.parquet`, computes item-item cosine similarity, zeroes the diagonal so an item cannot recommend itself, and exports a fitted model artifact.

This model is interpretable: it says, “users who interacted with this item also interacted with these nearby items.”

### Use case 2: implicit matrix factorization

The second baseline applies implicit-feedback confidence weighting, builds a weighted matrix, fits a `TruncatedSVD` model with 32 latent factors, reconstructs a score matrix, and exports the matrix-factorization artifact.

This model captures latent preference structure that direct item-neighborhood similarity can miss, especially in sparse interaction patterns.

### Use case 3: cold-start TF-IDF fallback

The third path handles sparse or new-item situations. It builds a TF-IDF vector space from item text, stores the vectorizer, sparse matrix, and item IDs, then retrieves similar items using cosine similarity.

The app intentionally disables sustainable reranking in the cold-start path. That is a guardrail: if collaborative evidence is weak, the system should not over-apply strategy signals.

## Strategy-aware reranking

After baseline candidate generation, EcoNudge builds a candidate pool with item context and strategy signals. The reranker blends baseline relevance with active strategy contributions.

The business interpretation is simple:

- baseline relevance protects user value;
- strategy weights steer the list toward business and sustainability objectives;
- normalized signals keep contributions comparable;
- rank shift and score delta explain what changed.

This is why the live app is a control room rather than a static demo. It lets a user adjust the policy layer and inspect how ranking behavior changes.

## Evaluation snapshot

The exported evaluation run documents:

- users for evaluation: 200;
- candidate items: 2,404;
- top-K: 10;
- strategies: deadstock, margin, return risk, logistics, and loyalty;
- explainability samples: 100.

| Metric | Baseline | EcoNudge |
| --- | ---: | ---: |
| Precision@10 | 0.0130 | 0.0270 |
| Recall@10 | 0.0144 | 0.0359 |
| NDCG@10 | 0.0238 | 0.0420 |
| Novelty | 0.00105 | 0.00150 |
| Diversity | 0.2900 | 0.3183 |
| Coverage | 0.0590 | 0.2980 |

The most important takeaway is not a single number. It is that the evaluation combines classical top-K ranking metrics with beyond-accuracy signals such as novelty, diversity, and coverage.

## Evaluation methodology

Notebook `04_Evaluation.ipynb` built the evaluation cohort and metric exports.

The evaluation flow:

1. build ground truth from `test.parquet`;
2. build candidate items from the train universe;
3. keep users present in both train and test;
4. evaluate a bounded 200-user cohort;
5. generate baseline predictions;
6. generate EcoNudge reranked predictions;
7. compute Precision@10, Recall@10, and NDCG@10;
8. compute beyond-accuracy proxies for novelty, diversity, and coverage;
9. export JSON, CSV, and report figures.

The metric formulas were implemented in `src/evaluation.py` and then documented in Notebook 05. Precision@10 measures relevant items in the shown list, Recall@10 measures recovered test items, and NDCG@10 rewards relevant items placed earlier in the ranking.

![EcoNudge ranking metrics comparing baseline and sustainable recommendations](media/econudge-ranking-metrics-baseline-vs-sustainable.png)

![EcoNudge beyond accuracy coverage novelty and diversity comparison](media/econudge-beyond-accuracy-coverage-novelty-diversity.png)

![EcoNudge metric deltas across evaluation dimensions](media/econudge-metric-deltas.png)

## Explainability layer

EcoNudge includes optional Gemma/Gemini-style explanation support. The project is designed to fail safely:

- if model evidence is missing, use deterministic fallback text;
- if local/API generation is unavailable, use fallback text;
- if explanation is disabled, no LLM text is generated;
- if the live demo lacks API configuration, it still runs.

The exported explainability evaluation shows fallback behavior clearly. In the documented run, fallback rate was 1.0 across 100 samples, two-sentence fallback rate was 1.0, and evidence-overlap rate was 0.93. This is presented as an honest runtime state, not hidden as a success claim.

![EcoNudge explainability evaluation showing fallback behavior](media/econudge-explainability-evaluation.png)

## Live Streamlit control room

The live demo is the public product surface of the project. It packages representative users, candidate pools, strategy controls, score panels, charts, and explanation toggles into a lightweight deployable Streamlit app.

The live bundle intentionally avoids the full training pipeline at runtime. It uses compact precomputed assets so visitors can inspect the behavior quickly.

The runtime flow is:

```text
user + model choice + top-K + strategy controls
    ↓
baseline model scores candidate items
    ↓
strategy layer optionally reranks items
    ↓
dashboard renders top-K, radar metrics, pressure scores, comparison table
    ↓
optional explanation layer uses Gemma/Gemini or safe fallback
```

The demo includes a control-room view, user-specific recommendation view, comparison view, documentation panels, cache controls, and diagnostics for failed recommendation computation.

![EcoNudge Streamlit control room home screen](media/econudge-streamlit-control-room-home.webp)

![EcoNudge recommendation dashboard showing tuned recommendation behavior](media/econudge-streamlit-recommendation-dashboard.webp)

![EcoNudge strategy comparison and decision-support screen](media/econudge-streamlit-strategy-comparison.webp)

## Failure modes and guardrails

The project explicitly handles several failure paths:

- missing processed files trigger setup guidance;
- cold-start use cases force baseline-only mode where sustainable reranking is intentionally disabled;
- Gemma/Gemini failures use safe fallback explanations;
- recommendation cache can be cleared from the app;
- telemetry tracks latency and cache-hit behavior for active and baseline bundles;
- tests cover model, engine, evaluation, data factory, and explanation behavior.

## Logic validation and automated pipeline

Notebook `05_Logic_Validation.ipynb` acts as the audit trail. It maps problems, pillars, strategies, use cases, formulas, metrics, runtime behavior, and observed results into one validation narrative.

Notebook `06_Pipeline.ipynb` is the automation layer. It runs:

1. data engineering pipeline;
2. validation gate;
3. modeling pipeline;
4. model artifact gate;
5. evaluation pipeline;
6. evaluation export gate;
7. final run outcome.

That gives the project a reproducible spine: the notebook story, Python modules, exported reports, figures, tests, and Streamlit demo all point to the same implementation.

## Why this is a masterpiece project

EcoNudge is not just “a recommender model.” It demonstrates a complete applied AI system:

- data engineering;
- recommender modeling;
- strategy-aware ranking;
- beyond-accuracy evaluation;
- explainability and fallback behavior;
- human-facing decision controls;
- public live deployment;
- academic report and reproducibility structure.

The best part is the design philosophy: business and sustainability objectives are not hidden behind the word “AI.” They are visible, adjustable, and measurable.

## Limitations

The project uses proxy signals for sustainability-related ranking. It does not claim audited environmental impact, verified carbon accounting, or production-grade retail deployment.

The H&M dataset is public and historical. Real production use would require current inventory, margin, returns, logistics, consent, monitoring, and governance data.

The live demo is intentionally lightweight. It represents the system behavior, while the full repository and report hold the deeper modeling and evaluation context.

## Future direction

Strong next steps would include:

- causal or counterfactual evaluation of reranking interventions;
- richer fairness and exposure analysis across item groups;
- real inventory and returns telemetry;
- A/B-safe offline replay protocols;
- model cards for strategy signals;
- governance workflows for business users changing weights;
- sustainability data integration from verified product lifecycle sources.

## Outcome

EcoNudge turns a recommender-system assignment into a mature applied AI artifact: a transparent sustainable recommendation engine that lets technical and non-technical users see how ranking choices change outcomes.

Explore the related [multi-objective recommender systems insight](/insights/articles/multi-objective-sustainable-recommenders/), browse the [architecture catalog](/architectures/), or [contact me](/contact/) to discuss responsible recommendation systems.
