---
title: "Scaling PostgreSQL Workloads for a Multi-Tenant Learning Platform"
project_id: "postgresql-scaling-learning-platform"
seo_title: "PostgreSQL Performance for an LMS"
date: 2026-06-29
description: "A reproducible PostgreSQL investigation that moved analytical work closer to the data, reduced transfer overhead, and stabilized read latency."
categories: ["Intelligent Infrastructure"]
category_slug: "intelligent-infrastructure"
technologies: ["PostgreSQL 15", "PL/pgSQL", "Python", "Docker", "Laravel", "Jupyter"]
industries: ["Education", "SaaS"]
capabilities: ["Query Optimization", "Database Benchmarking", "Bulk Ingestion", "Analytics", "Data Modeling"]
tags: ["PostgreSQL performance", "PL/pgSQL", "data gravity", "materialized views", "recursive CTE", "database architecture"]
featured: true
focus: "Database performance and data gravity"
evidence: "Synthetic, reproducible benchmarks"
---

> **Confidentiality notice:** This case study is intentionally anonymized under confidentiality and NDA obligations. Names, identifying details, screenshots, URLs, and selected implementation specifics have been removed or generalized. The technical narrative describes the architecture and engineering contribution without disclosing protected information.

## Executive summary

A learning platform had evolved from a compact web application into a multi-client system serving browser and mobile workloads. The expensive part was not one spectacularly bad query. It was a repeated architectural habit: large operational datasets crossed the database boundary, became application objects, and were aggregated in API processes.

This investigation tested a database-centric alternative. Aggregation, validation, and analytical read paths moved closer to PostgreSQL, while application services received smaller, purpose-shaped results. A public benchmark harness recreates the patterns using deterministic synthetic data; it contains no production records or proprietary schema.

In the recorded verification run, the optimized analytical read path fell from **1,718.528 ms to 18.705 ms**, a measured **98.91% improvement** in that synthetic environment. The 12-month aggregation benchmark improved from **865.565 ms to 437.740 ms**, or **49.43%**. These are benchmark observations, not promises for unrelated production systems.

![Latency comparison across the reproducible PostgreSQL benchmarks](visuals/latency-comparison.png)

## The engineering problem

As the platform expanded, previously local work became distributed work. API services repeatedly fetched raw rows, hydrated application-layer models, recomputed common aggregates, and serialized only a small summary back to clients.

That pattern created four pressures:

1. **Network amplification:** a small answer required transferring a large input.
2. **Application memory pressure:** workers materialized datasets that the database could aggregate directly.
3. **Unstable tail latency:** concurrent reports repeated similar scans and object construction.
4. **Read/write interference:** dashboards and background ingestion competed for the same tables.

The governing systems principle was straightforward: when the input is large and the answer is small, move the computation to the data—not the data to the computation.

## Architecture

{{< architecture-flow >}}

The optimized design kept the application layer responsible for authentication, orchestration, and response composition. PostgreSQL became responsible for operations it could execute efficiently with set-based plans, transaction visibility, indexes, and controlled precomputation.

## Pattern 1: replace repeated object hydration with set-based aggregation

The representative monthly acquisition report executed separate reads for each month and constructed application objects before counting them. The revised path grouped the full reporting window in one database operation and returned one compact row per month.

This reduced round trips and serialization. More importantly, it made the data contract explicit: the API asked for an aggregate, not the raw material required to invent that aggregate elsewhere.

The sanitized implementation is included in [`code/01_cursor_aggregation.sql`](code/01_cursor_aggregation.sql).

## Pattern 2: validate bulk ingestion once per statement

Row-level triggers can be convenient, but repeated trigger execution becomes expensive during large imports. PostgreSQL transition tables enable a statement-level trigger to inspect the inserted set as a relation.

That makes cross-row rules, duplicate detection, and batch audit records possible without paying the full trigger overhead for every row. The public pattern appears in [`code/02_bulk_ingestion_triggers.sql`](code/02_bulk_ingestion_triggers.sql).

## Pattern 3: separate operational writes from analytical reads

Repeated dashboard calculations were moved to a materialized read model. The operational schema remained authoritative; the view provided a deliberately shaped analytical surface that could be refreshed concurrently.

This is not universally better than live SQL. It is appropriate when freshness requirements tolerate a refresh interval and the cost of repeated calculation is greater than the operational complexity of maintaining the view.

## Pattern 4: express sequential logic explicitly

Learning streaks and contiguous activity windows are sequential problems. A recursive CTE made that sequence visible inside the query plan and removed a class of application-side loops. The pattern is documented alongside the analytical view in [`code/03_analytics_views_and_recursion.sql`](code/03_analytics_views_and_recursion.sql).

## Reproducible evidence

The benchmark uses PostgreSQL 15, Docker, Python, and deterministic synthetic data. The recorded results bundled with this case study are available in [`docs/benchmark-results.txt`](docs/benchmark-results.txt).

| Benchmark | Naive path | Optimized path | Recorded change |
|---|---:|---:|---:|
| 12-month aggregation | 865.565 ms | 437.740 ms | 49.43% faster |
| Analytical read path | 1,718.528 ms | 18.705 ms | 98.91% faster |
| Concurrent materialized-view refresh | Not applicable | 1.336 ms | Operational measurement |
| Bulk ingestion, 5,000 rows | Not comparable | 249.247 ms | Operational measurement |

The table intentionally does not manufacture percentage improvements where the harness did not record a comparable naive implementation.

## Trade-offs

- **Database logic needs ownership.** PL/pgSQL deserves versioning, tests, review, and observability like application code.
- **Materialized views exchange freshness for predictable reads.** Refresh behavior must match the product’s tolerance for staleness.
- **Recursive SQL is powerful but not automatically fast.** The recorded recursive streak workload remained expensive and should be profiled against window-function or incremental alternatives.
- **Synthetic benchmarks establish direction, not production certainty.** Hardware, distributions, concurrency, indexes, and cache state can alter results materially.
- **Pushing everything into the database would repeat the original mistake in reverse.** The useful boundary follows data gravity and transactional semantics, not ideology.

## What this demonstrates

The deeper result is not a collection of PostgreSQL features. It is a repeatable way to investigate a system:

1. trace where data moves;
2. measure the cost of the current boundary;
3. reshape the contract around the answer actually needed;
4. build a synthetic reproduction;
5. preserve the less flattering measurements as well as the wins;
6. document where the alternative becomes the wrong choice.

## Discuss a similar problem

If an API, report, or analytical workflow is moving too much data or becoming unpredictable under load, [send the system context and current constraint](/contact/). A useful first step is often a focused architecture and measurement review—not a rewrite.
