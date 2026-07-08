---
title: "Air Quality Monitoring Data Warehouse and Business Intelligence Analytics"
project_id: "air-quality-bi-data-warehouse"
seo_title: "Air Quality BI Data Warehouse"
date: 2026-07-08
description: "A PostgreSQL BI data warehouse for air-quality analytics using star schema modeling, SQL ETL, SCD2 technician history, validation, and PROV-O lineage."
categories: ["Decision Intelligence"]
category_slug: "decision-intelligence"
technologies: ["PostgreSQL", "SQL", "Python", "JupyterLab", "SQLAlchemy", "DBeaver", "Star Schema", "SCD Type 2", "PROV-O", "JSON-LD", "Data Warehousing"]
industries: ["Environmental Monitoring", "Business Intelligence", "Data Engineering", "Sustainability", "Public Sector Analytics"]
capabilities: ["Data Warehousing", "Dimensional Modeling", "SQL ETL", "Star Schema Design", "Slowly Changing Dimensions", "Data Validation", "Provenance Tracking", "Analytical Modeling"]
tags: ["data warehouse", "business intelligence", "PostgreSQL ETL", "star schema", "SCD Type 2", "air quality analytics", "data provenance", "analytics engineering"]
featured: false
focus: "Trusted environmental analytics data mart"
evidence: "Public GitHub repository, local README, SQL DDL, SQL ETL, validation checks, notebook orchestration, and PROV-O JSON-LD provenance record"
canonical_path: "/architectures/decision-intelligence/air-quality-bi-data-warehouse/"
github_url: "https://github.com/TuWienProjects/BI_2025_Assignment_1_Group_020"
---

> **Confidentiality notice:** This is a public academic Business Intelligence project. The public repository and project-level technical design are referenced directly, while student IDs, email addresses, local filesystem paths, database usernames, schema suffixes, password prompts, and private execution records are excluded from this portfolio page.

{{< airq-bi-control-tower >}}

## Executive summary

This project designed and implemented a complete data warehouse and Business Intelligence solution for air-quality monitoring analytics.

The system transforms operational environmental and maintenance data into an analytics-ready data mart. It connects pollutant readings, devices, geography, technician service activity, campaign assignments, and historical technician roles through a star schema implemented in PostgreSQL.

The project was not just a diagram. It included SQL DDL, SQL-first ETL, Python/Jupyter orchestration, post-load validation checks, SCD Type 2 history for technician roles, and a PROV-O JSON-LD provenance record describing source data, ETL scripts, generated facts and dimensions, software agents, timestamps, and row-count evidence.

{{< airq-star-schema-console >}}

## Business context

The source scenario modeled a global air-quality monitoring agency operating across 36 cities in 20 countries.

The operational system captured several domains:

- pollutant sensor readings, such as PM10 and NO2;
- weather and environmental context;
- sensor devices and their city/country placement;
- technician service and maintenance activity;
- role history for technicians;
- campaign initiatives linked to devices and time periods.

The BI goal was to make this data usable for analysts, operations managers, environmental teams, and decision-makers who need to understand both environmental trends and operational performance.

## Architecture and data flow

The implementation followed a three-layer warehouse pattern.

| Layer | Responsibility |
| --- | --- |
| Staging | Receives source CSV snapshots and synthetic campaign linkage tables. |
| Warehouse | Stores star-schema dimensions and facts optimized for analytical queries. |
| Orchestration | Uses Python and JupyterLab to execute SQL files, validate results, and generate provenance records. |

All transformations were SQL-driven and executed in PostgreSQL through Python's SQLAlchemy interface. This kept transformation logic close to the database engine while preserving notebook reproducibility.

The workflow was:

1. reset and create staging and warehouse schemas;
2. load operational CSV snapshots into staging;
3. load conformed dimensions;
4. load SCD2 technician role history;
5. populate reading and service fact tables;
6. run post-ETL validation checks;
7. generate machine-readable provenance.

## Star schema design

The data mart centered on two fact tables.

| Fact | Grain | Measures | Business questions |
| --- | --- | --- | --- |
| Reading fact | One environmental reading event by day, device, parameter, reading mode, and optional campaign | recorded value, data volume, data quality score, exceedance flag | Which pollutants exceed thresholds, where, and during which campaigns? |
| Service fact | One service event by day, device, service type, technician role, and optional campaign | service cost, duration, service quality score, underqualified flag | Which devices need maintenance, and do technician roles match required service levels? |

The dimensions gave analysts reusable drill paths:

| Dimension | Purpose |
| --- | --- |
| Time day | Year, quarter, month, week, day, weekend logic. |
| Device geography | Conformed device, city, country, sensor type, manufacturer, installation context. |
| Parameter | Pollutant or environmental parameter hierarchy, unit, group, and family. |
| Reading mode | Reading configuration and validity period. |
| Service type | Maintenance category, type, subtype, and minimum required role level. |
| Technician role SCD2 | Historical technician badge, role, level, effective dates, and current flag. |
| Campaign | Campaign name, sponsor, objective, and time window. |
| Alert status / threshold context | Threshold-driven alert analysis used for environmental flags. |

Every warehouse table included surrogate keys and load timestamps for traceability.

## SCD Type 2 technician history

The technician role dimension used Slowly Changing Dimension Type 2 logic.

Instead of overwriting role changes, the ETL produced effective-date rows with:

- employee business key;
- badge number;
- role name;
- role level;
- effective-from date;
- effective-to date;
- current-row flag.

The service fact joined service events to the technician role row valid on the service date. That made the `underqualified_flag` historically accurate: the check used the technician role at the time of service, not the technician's latest role.

This is the kind of detail that turns a data mart from a reporting table into a trustworthy analytical model.

## ETL implementation

The ETL was decomposed into ordered SQL files:

| Stage | Example responsibility |
| --- | --- |
| Time dimension load | Build day keys and calendar attributes. |
| Service type load | Load service categories and minimum required role levels. |
| Parameter load | Load pollutant and measurement metadata. |
| Technician role SCD2 load | Convert role validity ranges into historical dimension rows. |
| Device geography load | Join devices with city, country, sensor type, and installation attributes. |
| Campaign load | Load synthetic campaign and device assignment context. |
| Reading fact load | Enrich readings with dimensions, campaign matches, and exceedance flags. |
| Service fact load | Enrich services with device, service type, historical technician role, campaign, and underqualification logic. |

The fact ETL used campaign date matching and priority rules to associate devices with active campaigns where applicable.

## Validation and data quality

The post-load validation framework checked the warehouse before it was treated as analytics-ready.

| Check | Purpose |
| --- | --- |
| Row counts and reconciliation | Confirm source-to-target coverage. |
| Foreign-key integrity | Detect orphaned fact rows. |
| SCD2 consistency | Detect overlapping technician role date ranges. |
| Measure ranges | Verify numeric values stay within expected boundaries. |
| Null and domain checks | Confirm mandatory analytical fields are populated. |
| Campaign linkage | Confirm synthetic campaign/device relationships loaded successfully. |

The SCD2 overlap check specifically compared role date ranges per employee and returned an OK/FAIL status based on whether any overlaps existed.

## Provenance and auditability

The project generated a PROV-O JSON-LD provenance record.

The record captured:

- source entities such as CSV snapshots and campaign inputs;
- SQL ETL scripts as plan entities;
- generated warehouse tables as output entities;
- software agents such as PostgreSQL and Jupyter;
- execution timestamps;
- content hashes and row-count evidence.

This made the warehouse reproducible and inspectable. A table was not merely created; it was linked to the source files and SQL transformations that produced it.

## Analytics enabled

The final model supports cross-domain BI questions such as:

- Which cities or countries show the highest pollutant exceedance patterns?
- How does data quality vary by device, reading mode, campaign, or geography?
- Which devices required the most maintenance during campaign windows?
- Do technician role levels correlate with service duration or quality?
- Where do underqualified service assignments occur historically?
- How do campaigns relate to environmental readings and operational reliability?

## Roles and collaboration

The project was implemented collaboratively.

| Contributor | Public role |
| --- | --- |
| Muhammad Sajid Bashir | Data warehouse architecture, dimensional modeling, ETL orchestration, reading fact analysis. |
| Eman Shahin | Service fact modeling, validation framework, technician dimension and SCD2 logic. |

Student IDs, emails, and private course submission details are intentionally excluded.

## Limitations and future direction

The project is an academic warehouse implementation, not a deployed production monitoring platform.

Future directions documented or implied by the design include:

- adding real-time sensor ingestion through APIs;
- connecting the mart to Power BI, Tableau, or other dashboards;
- expanding campaign analytics with predictive modeling;
- moving the warehouse to a cloud analytical platform such as Snowflake or BigQuery if scale requires it.

Those are future options, not completed production claims.

## Outcome

The project delivered a complete BI and data-warehousing implementation:

- PostgreSQL star schema for environmental and operational analytics;
- two analytical fact tables and shared dimensions;
- SQL-first ETL orchestrated through Python/Jupyter;
- SCD Type 2 role history for time-aware service analysis;
- validation checks for integrity, ranges, domains, and history consistency;
- PROV-O JSON-LD provenance for auditability;
- a public repository suitable for review and reproduction.

Related reusable concept: [Designing Trustworthy Analytics Data Marts](/insights/articles/trustworthy-analytics-data-marts/).
