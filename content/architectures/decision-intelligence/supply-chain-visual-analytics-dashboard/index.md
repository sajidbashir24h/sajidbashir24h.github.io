---
title: "Supply Chain Dashboard: Where Does the Money Go, and Why Are Orders Late?"
project_id: "supply-chain-visual-analytics-dashboard"
seo_title: "Interactive Supply Chain Dashboard in Python and Dash"
date: 2026-12-27
description: "An interactive Python and Dash dashboard that turns 180,519 supply chain order lines into five clear answers, tested against the raw data and shipped offline."
categories: ["Decision Intelligence"]
category_slug: "decision-intelligence"
technologies: ["Python", "Dash", "Plotly", "Pandas", "NumPy", "Pytest", "PyInstaller", "CSS"]
industries: ["Supply Chain", "Logistics", "E-Commerce", "Retail Analytics", "Data Visualization"]
capabilities: ["Interactive Data Visualization", "Visual Analytics", "Linked Views", "Exploratory Data Analysis", "Data Quality Validation", "Automated Testing", "Offline Desktop Delivery"]
tags: ["supply chain dashboard", "Python Dash", "Plotly", "visual analytics", "linked views", "delivery performance", "data storytelling", "TU Wien"]
featured: true
focus: "Visual analytics for supply chain decisions"
evidence: "GitHub repository with source code, 143 automated tests, notebooks and design documentation"
canonical_path: "/architectures/decision-intelligence/supply-chain-visual-analytics-dashboard/"
github_url: "https://github.com/TuWienProjects/supply-chain-dashboard"
---

> **Confidentiality notice:** This is an academic project from TU Wien, built by a team of two on a public CC0 dataset. The repository, design and results are referenced directly. Student numbers, course correspondence and local file paths are left out. The dataset's customer fields, such as names and addresses, are never loaded.

{{< delivery-promise-board >}}

## In one minute

A global retailer has 180,519 order lines, 164 destination countries and three years of history. The manager has five questions and no time to read a report.

We built one screen that answers them. Each chart states its finding as a headline. Click a country, month, product category or shipping mode and everything else follows. It runs from a single Windows file, with no installation and no internet.

| Question | What the data says |
| --- | --- |
| Where does the revenue come from? | The USA, France, Mexico and Germany bring 34%. |
| What changed over time? | Orders shrank from three items to one in October 2017. By January 2018, monthly revenue was 68% below its earlier average. |
| Which products matter? | 8 of 50 categories make 85% of revenue. |
| Do discounts cause the losses? | No. About 19% of lines lose money at every discount level. |
| Which deliveries are late? | It depends on the shipping mode, not the destination. |

![Dashboard start view with five KPI cards, a world map, a revenue trend, product categories, losses by discount and late deliveries](media/dashboard-overview.webp)

## Who it is for

The dashboard is written for an operations or sales manager who knows the business but not the dataset. That decided a lot: no statistics jargon in the headlines, no scrolling, and the detail kept one click or one hover away.

Its scope is deliberately narrow. It explains what happened. It does not forecast, and it does not connect to a live system.

## How it is built

```text
Raw CSV (180,519 lines)
   │  data_loader.py    drops personal data, maps 164 country names to ISO codes
   ▼
Clean data cache        typed columns, about 32 MB in memory
   │  filters.py        filter and KPI rules, no web code, unit-tested
   ▼
One main callback       KPIs + five charts + headlines, always updated together
   │  figures/*.py      one file per chart, results cached
   ▼
Browser                 Plotly charts; clicks go back as a "selection"
```

Three decisions carry most of the weight.

**The rules live outside the web framework.** Filtering and KPI logic is plain Python. It can be tested without starting a browser, and a new chart cannot invent its own definition of "late".

**One callback updates everything.** In an earlier version the headlines had their own callback. On a busy computer, a new headline could sit above an old chart for a moment. Now they arrive together or not at all.

**A chart never filters itself.** Click *First Class* in the delivery chart and the other views filter to it, while the delivery chart keeps all four modes and highlights one. Otherwise the click would remove the very comparison you clicked for.

## Clicking through a question

This is the dashboard filtered to First Class. The late rate jumps to 100%, while margin and product mix barely move. The headlines have also turned into neutral questions, because a finding checked on all the data may not hold for a slice of it.

![Dashboard filtered to First Class shipping, with a late rate of 100 percent and a margin of 12.7 percent](media/dashboard-first-class-filter.webp)

Every card also has a second view behind a small toggle: margin instead of revenue, markets instead of the total, regions instead of shipping modes.

![Second view of each chart: margin by country, revenue by market, margin by category, profit by discount and late rate by region](media/dashboard-detail-views.webp)

## What went wrong, and what we did

| Problem | Fix |
| --- | --- |
| The first version was correct but too busy: many colors, long notes, two charts per card. | We rebuilt it around one chart and one message per card. |
| Picking Africa showed "−87.8% in 2017". It looked like a collapse, but Africa was only served for six months. | The yearly change is hidden unless both years have orders in every month. |
| With no matching orders, one chart went blank. A test had passed because the message existed in the code, even though nobody could see it. | We fixed the position and now measure it in a real browser. |
| Store coordinates looked like customer locations. | We ignore them and map orders by destination country. |

## How we know the numbers are right

- **143 automated tests** cover the data, filters, charts, clicks and design rules, such as axes starting at zero and readable text contrast.
- **An independent recalculation** from the raw CSV, in separate code, matched the dashboard for hundreds of random filter combinations.
- **The packaged program** was clicked through in a real browser, at screen sizes from 1280 × 609 to full HD, with no external requests.
- **The findings** also hold when the orders are split into two random halves.

## Honest limits

- The delivery data is suspiciously tidy. Every First Class line takes exactly two days, and Second Class spreads evenly over two to six. Real logistics is messier, so treat this as a demonstration of method, not as evidence about a real carrier.
- The data shows that losses are not linked to discounts. It cannot say what does cause them.
- Margins of small countries swing by chance. Countries with under 100 lines are grayed out, and the tooltip shows the line count.
- The packaged version is for Windows only. The source code runs wherever Python does.

## What I would add next

A hosted demo, so nobody has to download anything. After that, a cost view per shipping mode, because the natural next question is what those broken promises cost.

## The source

The code, tests, notebooks and design documents are on GitHub: [TuWienProjects/supply-chain-dashboard](https://github.com/TuWienProjects/supply-chain-dashboard).

The [white paper on designing honest dashboards](/insights/articles/designing-honest-dashboards-supply-chain/) tells the longer story, including the version we threw away. You can also browse [more architectures](/architectures/) or [get in touch](/contact/).
