---
title: "Designing Trustworthy Analytics Data Marts with Star Schemas and Lineage"
seo_title: "Trustworthy Data Marts"
date: 2026-07-08
lastmod: 2026-07-08
description: "A practical guide to trustworthy analytics data marts: fact grains, conformed dimensions, SCD2 history, validation checks, and lineage."
content_type: "article"
source: "Local"
tags: ["Data Warehousing", "Business Intelligence", "Star Schema", "SCD Type 2", "Data Validation", "Data Provenance"]
keywords: ["trustworthy data mart", "star schema design", "SCD Type 2", "business intelligence validation", "data warehouse lineage", "analytics engineering"]
canonical_url: "https://sajidbashir24h.github.io/insights/articles/trustworthy-analytics-data-marts/"
---

A dashboard is only as trustworthy as the data mart underneath it.

Business Intelligence projects often fail quietly because the warehouse looks polished, but the model cannot answer basic trust questions:

- What does one fact row mean?
- Which dimensions are shared across facts?
- Was historical context preserved or overwritten?
- Which validation checks ran after ETL?
- Can we trace a metric back to source data and transformation scripts?

The related [air-quality BI case study](/architectures/decision-intelligence/air-quality-bi-data-warehouse/) applies these ideas to environmental readings, service operations, technician roles, and campaign analytics. This insight generalizes the reusable design pattern.

{{< trustworthy-data-mart-map >}}

## Start with fact grain

A fact table must begin with a grain statement.

For example:

```text
one environmental reading event by day, device, parameter, reading mode, and campaign
```

or:

```text
one maintenance service event by day, device, service type, technician role, and campaign
```

Without this statement, teams tend to mix event-level facts, daily summaries, and derived metrics in the same table. That creates double counting and confusing dashboards.

## Use conformed dimensions

Conformed dimensions make facts comparable.

If reading facts and service facts both use the same time, geography, device, and campaign dimensions, analysts can ask cross-domain questions:

- Did service activity increase in cities with poor data quality?
- Which campaigns were associated with high sensor uptime?
- Which countries show both pollutant exceedance and high maintenance cost?

The dimension does not merely label the fact. It becomes the shared vocabulary of the analytics system.

## Preserve history where it changes meaning

Slowly Changing Dimension Type 2 is useful when a historical attribute changes the interpretation of a fact.

Technician roles are a good example. If a technician is promoted, historical service events should still be evaluated against the role they had at the time of service.

SCD2 solves this by creating validity windows:

| Field | Purpose |
| --- | --- |
| business key | identifies the technician or entity |
| effective from | date the version begins |
| effective to | date the version ends |
| current flag | marks the active version |
| surrogate key | joins the fact to the correct historical version |

The fact load should join on both the business key and the fact date.

## Validate after the load

Trustworthy data marts need post-ETL checks, not just successful inserts.

Minimum checks include:

- row count reconciliation;
- foreign-key integrity;
- mandatory-field null checks;
- domain checks for categorical values;
- measure range checks;
- duplicate and grain checks;
- SCD2 overlap checks;
- orphaned dimension and fact checks.

Validation queries should produce explicit OK/FAIL outputs so the ETL run can be reviewed without manually inspecting every table.

## Attach lineage

Lineage answers the question:

```text
Which source files, SQL scripts, software agents, and timestamps produced this analytical table?
```

A lightweight provenance record can start as JSON-LD, YAML, or a relational audit table. The storage format matters less than the habit of recording:

- source entities;
- transformation scripts;
- target entities;
- execution timestamp;
- row counts;
- content hashes where useful;
- environment and tool identifiers;
- validation status.

This turns the warehouse from a collection of tables into an evidence-backed analytical product.

## Trade-offs

| Choice | Benefit | Cost |
| --- | --- | --- |
| Star schema | Simple, fast, analyst-friendly | Requires upfront dimensional modeling |
| SQL-first ETL | Transparent and database-native | Can become hard to modularize without conventions |
| SCD2 | Preserves historical truth | Adds join complexity and range validation |
| Notebook orchestration | Reproducible and teachable | Needs care to avoid hidden manual state |
| Provenance records | Auditability and reproducibility | Requires naming discipline |

## Practical checklist

Before calling a data mart analytics-ready, verify:

1. Every fact table has a written grain.
2. Measures are additive, semi-additive, or non-additive by design.
3. Shared dimensions are conformed across facts.
4. Surrogate keys are used in facts.
5. Historical attributes use SCD2 where needed.
6. ETL loads dimensions before facts.
7. Foreign-key checks return no orphaned facts.
8. SCD2 date ranges do not overlap for the same business key.
9. Mandatory fields and measure ranges are validated.
10. Source files, SQL scripts, outputs, and run metadata are traceable.

## Closing perspective

The best BI systems do not only make dashboards possible. They make decisions defensible.

The durable principle is:

```text
Model the business question, validate the warehouse, and preserve the evidence trail.
```

That is what turns raw operational data into trustworthy analytics.
