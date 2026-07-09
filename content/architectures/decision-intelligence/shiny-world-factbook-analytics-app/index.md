---
title: "Interactive Global Indicators Analytics App with R Shiny and CIA World Factbook Data"
project_id: "shiny-world-factbook-analytics-app"
seo_title: "R Shiny Global Indicators Analytics App"
date: 2026-07-08
description: "A deployed R Shiny app for exploring CIA World Factbook 2020 indicators with maps, distributions, continent comparisons, LOESS scatterplots, and tables."
categories: ["Decision Intelligence"]
category_slug: "decision-intelligence"
technologies: ["R", "Shiny", "ggplot2", "plotly", "ggplotly", "DT", "dplyr", "jsonlite", "countrycode", "maps", "Viridis", "Posit Connect"]
industries: ["Global Development", "Data Visualization", "Education", "Public Policy Analytics", "Statistical Computing"]
capabilities: ["Interactive Data Visualization", "Reactive Analytics", "Geospatial Mapping", "Exploratory Data Analysis", "Cloud Deployment", "Data Storytelling", "Usability Design"]
tags: ["R Shiny", "CIA World Factbook", "interactive analytics", "data visualization", "ggplotly", "global development indicators", "Posit Connect", "statistical computing"]
featured: false
focus: "Interactive global development analytics"
evidence: "Public GitHub repository, local app.R, README, CIA World Factbook JSON dataset, Posit manifest, and deployed Shiny app link"
canonical_path: "/architectures/decision-intelligence/shiny-world-factbook-analytics-app/"
github_url: "https://github.com/TuWienProjects/2025S_AKSTA_Case_Study_4"
live_app_url: "https://01976fae-9132-fc8d-d7e2-9ba878824856.share.connect.posit.cloud/"
---

> **Confidentiality notice:** This is a public academic Statistical Computing project. The public repository, deployed app, and project-level technical design are referenced directly; local filesystem paths, private working files, deployment tokens, and personal execution history are excluded.

{{< shiny-global-indicators-lab >}}

## Executive summary

This project built and deployed an interactive R Shiny application for exploring global development indicators from the 2020 CIA World Factbook.

The application lets visitors move between two analytical modes:

- univariate exploration through a world map, global distributions, continent-level boxplots, continent density plots, and optional raw-data tables;
- multivariate exploration through interactive scatterplots with continent coloring, point scaling by population or area, and LOESS smoothing by continent.

The project was delivered as a complete Shiny app, not just a static report. It includes a single `app.R` application, a JSON data source, package dependency manifest, Plotly-enabled visualization outputs, and a Posit Connect deployment.

## Context and users

The coursework goal was to convert a structured global dataset into a usable analytical interface.

Potential users include:

- students learning exploratory statistics and interactive visualization;
- educators demonstrating global indicator relationships;
- researchers comparing country-level development measures;
- policy-oriented visitors who need a quick way to inspect country and continent patterns.

The app is intentionally approachable. A visitor does not need to know R, ggplot syntax, or the raw data schema to explore the indicators.

## Dataset and indicator scope

The local source dataset contains 227 country or territory records. Each row includes country metadata, ISO3 code, continent, subcontinent, status, and numeric indicators.

The app exposes six main analytical variables:

| Indicator | Meaning in the app |
| --- | --- |
| Public education expenditure | Education expenditure as a percentage of GDP |
| Youth unemployment rate | Youth unemployment for ages 15–24 |
| Net migration rate | Net migration per 1,000 population |
| Population growth rate | Annual population growth rate |
| Fossil-fuel electricity share | Share of electricity from fossil fuels |
| Life expectancy | Life expectancy at birth |

Two additional measures, population and area, are used as point-size options in the multivariate scatterplot.

The dataset includes five continent groups: Africa, Americas, Asia, Europe, and Oceania.

## Application architecture

The app follows a compact Shiny architecture:

```text
data_cia2.json
      ↓
jsonlite::fromJSON()
      ↓
Shiny reactive inputs
      ↓
dplyr data shaping + countrycode map join
      ↓
ggplot2 analytical layers
      ↓
plotly / DT interactive outputs
      ↓
Posit Connect deployment
```

The `server` function loads the dataset once at startup. User selections then drive reactive transformations rather than rebuilding the entire application state manually.

## User-facing modules

### 1. Univariate analysis

The univariate tab asks one question at a time: “How is this indicator distributed globally and by continent?”

It includes:

- a variable selector with readable labels;
- a raw-data table triggered by a button;
- a Plotly world map;
- global boxplot;
- global histogram with density curve;
- continent-level boxplot;
- continent-level density plot.

Missing country values are visible as gray map areas, which is important because absence of data is itself part of the analytical story.

### 2. Multivariate analysis

The multivariate tab compares two selected indicators.

It includes:

- X-axis variable selector;
- Y-axis variable selector;
- point-size selector for population or area;
- scatterplot colored by continent;
- LOESS trend lines grouped by continent.

This gives a quick way to inspect whether two development indicators appear related and whether that relationship differs across regions.

## Technical implementation

The app uses:

- `shiny` for layout, inputs, server outputs, and reactive flow;
- `jsonlite` to load `data_cia2.json`;
- `dplyr` for selection, renaming, and joins;
- `ggplot2` for map, boxplot, histogram, density, and scatterplot layers;
- `plotly` / `ggplotly()` for hoverable and interactive chart rendering;
- `DT` for the embedded data table;
- `countrycode` to convert map region names to ISO3 country codes;
- `maps::map_data("world")` for world polygon geometry;
- `viridis` for map color scaling;
- Posit Connect deployment metadata through `manifest.json`.

## Geospatial workflow

The map view uses `map_data("world")` to produce polygon coordinates and region names. The app then derives ISO3 codes with `countrycode()` and joins those map polygons to the CIA data by ISO3.

That design matters because country names are inconsistent across datasets. Joining by standardized codes is more reliable than joining by display names alone.

## Interaction and accessibility choices

The interface uses readable labels such as “Life expectancy” and “Youth unemployment rate” instead of exposing raw column names first.

The visual outputs are organized into tabs so visitors can move from simple map exploration to statistical distribution and then to multivariate comparison. Tooltips provide country/value context on the map, while the table gives users a text-based way to inspect selected values.

## Deployment and reproducibility

The project includes a `manifest.json`, which documents package dependencies for deployment. The app was deployed to Posit Connect and can be opened directly from this case study.

The public repository is available here: [TuWienProjects/2025S_AKSTA_Case_Study_4](https://github.com/TuWienProjects/2025S_AKSTA_Case_Study_4).

The deployed Shiny app is available here: [Launch the CIA World Factbook Shiny app](https://01976fae-9132-fc8d-d7e2-9ba878824856.share.connect.posit.cloud/).

## Testing and failure handling

The implementation uses `req()` guards before reactive outputs render, reducing errors from incomplete inputs.

Important checks during development included:

- confirming the JSON dataset loads correctly;
- validating that selected variables exist before plotting;
- checking map joins for missing ISO3 mappings;
- verifying that missing indicator values are not silently converted into false zeroes;
- testing the deployed app in a cloud environment after manifest generation.

## Limitations

This project is an exploratory visualization tool, not a causal model.

The app does not claim to predict development outcomes, rank countries, or explain policy causality. LOESS curves help visitors see local patterns in scatterplots, but they should be interpreted as exploratory visual aids rather than statistical proof.

The dataset is also a 2020 snapshot. It is useful for learning and exploration, but current policy analysis would require updated sources and documented refresh logic.

## Future direction

Useful extensions would include:

- source notes and methodology explanations for each indicator;
- downloadable filtered data;
- bookmarked URLs for selected views;
- accessibility-focused color palette checks;
- automated data refresh with source versioning;
- uncertainty and missingness summaries per continent;
- optional regression diagnostics beyond visual LOESS trends.

## Outcome

The project delivered a polished, deployed, mobile-friendly Shiny analytics app that demonstrates the full R-based web app lifecycle: data ingestion, reactive UI, geospatial joining, statistical graphics, interactive tables, dependency management, deployment, and public sharing.

It is a compact example of turning a static public dataset into a usable data product.

Explore the related [reactive data storytelling insight](/insights/articles/reactive-data-storytelling-shiny/), browse the [architecture catalog](/architectures/), or [contact me](/contact/) to discuss similar analytical applications.
