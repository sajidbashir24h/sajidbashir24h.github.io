---
title: "Scaling a Laravel LMS with PostgreSQL Data-Gravity Patterns"
project_id: "postgresql-scaling-learning-platform"
seo_title: "Laravel LMS PostgreSQL Scaling Case Study"
date: 2026-06-29
description: "A public PostgreSQL scaling postmortem showing how a Laravel LMS moved aggregation, ingestion validation, analytics, and streak logic closer to the database engine."
categories: ["Intelligent Infrastructure"]
category_slug: "intelligent-infrastructure"
technologies: ["PostgreSQL 15", "PL/pgSQL", "Laravel", "Python", "Docker", "Jupyter", "Kaggle"]
industries: ["Education", "SaaS"]
capabilities: ["PostgreSQL Optimization", "Database Benchmarking", "Bulk Ingestion", "Materialized Analytics", "Backend Performance"]
tags: ["PostgreSQL performance", "Laravel optimization", "data gravity", "materialized views", "recursive CTE", "database architecture"]
featured: true
focus: "Database performance and data gravity"
evidence: "Public GitHub benchmark suite with synthetic, reproducible data"
github_url: "https://github.com/sajidbashir24h/lms-postgres-scaling-patterns"
canonical_path: "/architectures/intelligent-infrastructure/postgresql-scaling-learning-platform/"
---

> **Confidentiality notice:** This is a public, non-anonymous engineering case study backed by an open-source benchmark suite using deterministic synthetic LMS data. It does not contain production user records, proprietary schemas, credentials, or private customer data. The public source is available on [GitHub](https://github.com/sajidbashir24h/lms-postgres-scaling-patterns).

## Executive summary

A Laravel learning platform began as a proof of concept and then quietly became a production SaaS system. Once mobile APIs entered the picture, the old monolithic habits became expensive: PHP workers pulled large PostgreSQL result sets across the network, hydrated them into application objects, and then computed small monthly summaries, dashboard rankings, and learning streaks in process memory.

That was the real "ORM wall." PostgreSQL already knew how to group, rank, validate, and traverse the data; the application was paying to move too much raw material just to produce compact answers.

The fix was not "put everything in SQL." It was more precise than that: keep authentication, authorization, orchestration, and product composition in Laravel, but push heavy data-local work into PostgreSQL where the execution engine, indexes, transaction visibility, and precomputed read models could do the job with less network transfer.

The public benchmark suite recreates the core patterns with synthetic data. In the recorded verification run, the optimized analytical read path fell from **1,718.528 ms to 18.705 ms**, a measured **98.91% improvement** in that synthetic environment. The 12-month aggregation benchmark improved from **865.565 ms to 437.740 ms**, or **49.43%**. The accompanying postmortem deck describes the broader production target as a **4s to sub-millisecond dashboard-read shift** after materialization; the sections below separate reproducible benchmark evidence from narrative context.

![Latency comparison across the reproducible PostgreSQL benchmarks](visuals/latency-comparison.png)

{{< postgres-scaling-lab >}}

## Public project links

- [GitHub source and Docker benchmark suite](https://github.com/sajidbashir24h/lms-postgres-scaling-patterns)
- [Hashnode technical deep dive](https://adb-sajidbashir24h.hashnode.dev/data-gravity-in-laravel-scaling-an-lms-with-postgresql-advanced-patterns)
- [Kaggle notebook playground](https://www.kaggle.com/code/sajidbashir24h/lms-postgresql-optimization-walkthrough)
- [Kaggle synthetic LMS dataset](https://www.kaggle.com/datasets/sajidbashir24h/saas-lms-telemetry-and-activity-logs)

## The engineering problem

As the platform expanded, previously local work became distributed work. API services repeatedly fetched raw rows, hydrated application-layer models, recomputed common aggregates, and serialized only a small summary back to clients.

That pattern created four pressures:

1. **Network amplification:** a small answer required transferring a large input.
2. **Application memory pressure:** workers materialized datasets that the database could aggregate directly.
3. **Unstable tail latency:** concurrent reports repeated similar scans and object construction.
4. **Read/write interference:** dashboards and background ingestion competed for the same tables.

The governing systems principle was straightforward: when the input is large and the answer is small, move the computation to the data - not the data to the computation.

## Synthetic LMS data model

The repo does not reuse a production schema. It generates a representative LMS benchmark schema with four main domains:

| Domain | Purpose | Important fields |
|---|---|---|
| `lms_users` | account and segmentation base | `user_id`, `email_hash`, `country_code`, `plan_tier`, `is_active`, `last_active_date` |
| `course_enrollments` | learning progress context | `course_id`, `enrolled_at`, `completed_at`, `progress_pct`, `source_channel` |
| `newsletter_leads` | acquisition and conversion reporting | `acquisition_channel`, `campaign_code`, `captured_at`, `converted_at` |
| `daily_activity_logs` | activity telemetry and streaks | `activity_date`, `minutes_learned`, `lessons_completed`, unique user/day constraint |

The generator creates **12,000 synthetic users**, about **216,000 newsletter leads**, course enrollment records, and sparse daily activity over a rolling period. The data intentionally includes distribution shape - plans, countries, channels, conversion state, active users, and activity sparsity - so the benchmark tests realistic query behavior without carrying private records.

## Architecture boundary

{{< architecture-flow >}}

The optimized design kept Laravel responsible for authentication, permissions, request validation, orchestration, and response composition. PostgreSQL became responsible for operations it could execute efficiently with set-based plans, transaction visibility, indexes, and controlled precomputation.

That boundary mattered because every optimization changed the contract between the application and the database:

| Workload | Old contract | Better contract |
|---|---|---|
| Monthly acquisition report | "Give PHP all lead rows for each month." | "Return one aggregate row per month." |
| Mobile activity sync | "Validate and update user state once per row." | "Validate the inserted batch and update affected users once." |
| Dashboard ranking | "Compute live window rankings per request." | "Read from a refreshable materialized view." |
| Learning streaks | "Export activity histories and loop in memory." | "Traverse user/day adjacency inside PostgreSQL." |

## Pattern 1: replace repeated object hydration with set-based aggregation

The representative monthly acquisition report executed separate reads for each month and constructed application objects before counting them. In the public benchmark, the naive path pulls monthly lead batches into Python to emulate the same application-layer cost that an Eloquent-heavy implementation would create.

The optimized path groups the full reporting window in one database operation and returns one compact row per month. The SQL function uses a generated month series, a grouped aggregate over `newsletter_leads`, and a cursor return path. The important shift is not the cursor by itself; it is that the data contract returns **12 report rows** instead of transferring large raw lead batches for application-side counting.

The public implementation is included in [`code/01_cursor_aggregation.sql`](code/01_cursor_aggregation.sql).

Supported observations from the repository:

- the benchmark models roughly 18k leads per month;
- the optimized path performs one grouped operation over the reporting window;
- EXPLAIN evidence shows `HashAggregate` and a compact memory footprint for grouped rows;
- the reproducible run recorded **865.565 ms -> 437.740 ms**, or **49.43% faster**, for Benchmark A.

## Pattern 2: validate bulk ingestion once per statement

Mobile/offline sync can send thousands of activity records at once. A row-level trigger makes validation easy to attach, but it repeats trigger invocation, validation, and related user updates once per inserted row. At 5,000 rows, that means 5,000 trigger calls and repeated lock pressure on user records.

The optimized benchmark uses PostgreSQL transition tables:

- `REFERENCING NEW TABLE AS new_batch` exposes the inserted set as a relation;
- one validation query rejects invalid dates, negative lessons, or invalid minute ranges;
- one grouped update advances each affected user's `last_active_date`;
- the transaction still fails as a unit if the batch violates the rule.

The public pattern appears in [`code/02_bulk_ingestion_triggers.sql`](code/02_bulk_ingestion_triggers.sql). The README's EXPLAIN notes show the statement-level trigger firing once for the batch, not once per row. The recorded benchmark table reports the optimized 5,000-row ingestion path at **249.247 ms** in the synthetic run; the postmortem narrative describes production-style row-trigger paths as materially slower under lock pressure.

## Pattern 3: separate operational writes from analytical reads

Dashboard ranking was the cleanest data-gravity example. Ranking users by monthly engagement required aggregation, active-user filtering, and window ranking. Running that against live operational tables for every dashboard request produced repeated scans and cache competition.

The optimized design introduced a materialized read model:

- operational tables stayed authoritative;
- the materialized view precomputed monthly user metrics and ranks;
- a unique index enabled `REFRESH MATERIALIZED VIEW CONCURRENTLY`;
- dashboards read a compact analytical surface instead of recomputing the whole ranking.

This is appropriate when dashboard freshness can tolerate a refresh schedule. It is not appropriate for workflows that require the latest committed row on every request.

The public implementation is in [`code/03_analytics_views_and_recursion.sql`](code/03_analytics_views_and_recursion.sql). In the reproducible benchmark, the analytical read path improved from **1,718.528 ms to 18.705 ms**, or **98.91% faster**. The same run measured concurrent materialized-view refresh at **1.336 ms** for the recorded refresh operation.

## Pattern 4: express sequential logic explicitly

Learning streaks are sequential: user activity on day `d` matters because of day `d + 1`. The naive application boundary exported user activity histories and calculated adjacency in memory. That reduced database work, but increased network transfer and application memory pressure.

The benchmark moves the sequence into SQL:

- deduplicate user activity into a temporary user/day table;
- index `(user_id, activity_date)`;
- seed streak starts where the previous day is absent;
- recursively walk adjacent days;
- return one longest-streak result per user.

This pattern is honest about its trade-off. The recorded recursive workload still took **8,475.884 ms** in the synthetic run, so the win is not raw latency in isolation. The architecture win is moving from request-time PHP memory pressure to a batchable database-side calculation that returns compact results. For production, the next review would compare this against window-function islands-and-gaps queries or incremental streak maintenance.

## Reproducible verification runbook

The repository includes a cross-platform verifier:

```bash
python scripts/verify_repro.py
```

That command checks for Docker, starts an isolated PostgreSQL 15 container, waits for readiness, runs `scripts/run_lms_benchmarks.py`, and writes:

- `docs/live_benchmark_results.md`
- `docs/latency_comparison.png`

The verifier supports useful options:

| Option | Use |
|---|---|
| `--keep-container` | leave the PostgreSQL container running for inspection |
| `--port 5434` | avoid a local port conflict |
| `--aggregation-baseline-mode app-materialize-json` | model application-side materialization for Benchmark A |
| `--no-require-positive-benchmark-a` | disable the fail-fast assertion when testing alternatives |

The notebook entry point, `lms_optimization_walkthrough.ipynb`, is designed for local Jupyter, Google Colab-style environments, and Kaggle. Kaggle mode uses a `DATABASE_URL` secret rather than hardcoded credentials.

## Recorded benchmark evidence

The benchmark uses PostgreSQL 15, Docker, Python, and deterministic synthetic data. The recorded results bundled with this case study are available in [`docs/benchmark-results.txt`](docs/benchmark-results.txt), and the full runbook lives in the public GitHub repository.

| Benchmark | Naive path | Optimized path | Recorded change |
|---|---:|---:|---:|
| 12-month aggregation | 865.565 ms | 437.740 ms | 49.43% faster |
| Bulk ingestion, 5,000 rows | Not comparable in bundled table | 249.247 ms | Operational measurement |
| Analytical read path | 1,718.528 ms | 18.705 ms | 98.91% faster |
| Concurrent materialized-view refresh | Not applicable | 1.336 ms | Operational measurement |
| Recursive streaks | Not comparable in bundled table | 8,475.884 ms | Batchability / memory-boundary measurement |

The table intentionally does not manufacture percentage improvements where the harness did not record a comparable naive implementation.

## Kaggle and dataset direction

The repo is useful beyond the portfolio page because the synthetic LMS dataset can support related data-engineering exercises:

- dbt-style staging, intermediate, and mart modeling;
- churn and engagement feature engineering;
- BI dashboards for funnels, cohorts, and course completion;
- lifecycle segmentation for activation and re-engagement workflows.

That makes the project stronger than a single benchmark post. It can become a small public playground for database optimization, analytics modeling, and reproducible engineering communication.

## Why this belongs in the portfolio

This project is useful evidence because it is not just a polished story. It includes source SQL, benchmark scripts, Docker setup, a notebook walkthrough, generated charts, and reproducibility instructions. A reviewer can inspect the implementation choices instead of only reading a claim.

It also shows a practical senior-backend judgment: PostgreSQL features were chosen to reduce a measured boundary cost, not to make the database fashionable. The API still owns user-facing behavior; PostgreSQL owns work that is naturally data-local.

## Trade-offs

- **Database logic needs ownership.** PL/pgSQL deserves versioning, tests, review, and observability like application code.
- **Materialized views exchange freshness for predictable reads.** Refresh behavior must match the product's tolerance for staleness.
- **Recursive SQL is powerful but not automatically fast.** The recorded recursive streak workload remained expensive and should be profiled against window-function or incremental alternatives.
- **Synthetic benchmarks establish direction, not production certainty.** Hardware, distributions, concurrency, indexes, and cache state can alter results materially.
- **Pushing everything into the database would repeat the original mistake in reverse.** The useful boundary follows data gravity and transactional semantics, not ideology.

## Future direction

The repository already names sensible next extensions:

- declarative partitioning for very large activity logs;
- JSONB indexing strategies for telemetry attributes;
- BRIN vs. B-tree comparisons for append-heavy workloads;
- repeatable CI execution profiles for benchmark verification.

Those are future improvements, not delivered production claims.

## What this demonstrates

The deeper result is not a collection of PostgreSQL features. It is a repeatable way to investigate a system:

1. trace where data moves;
2. measure the cost of the current boundary;
3. reshape the contract around the answer actually needed;
4. build a synthetic reproduction;
5. preserve the less flattering measurements as well as the wins;
6. document where the alternative becomes the wrong choice.

## Discuss a similar problem

If an API, report, or analytical workflow is moving too much data or becoming unpredictable under load, [send the system context and current constraint](/contact/). A useful first step is often a focused architecture and measurement review - not a rewrite.
