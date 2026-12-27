---
title: "Correct but Unreadable: Rebuilding a Supply Chain Dashboard People Can Trust"
seo_title: "Designing Honest Dashboards: A Technical White Paper"
date: 2026-12-27
lastmod: 2026-12-27
description: "A technical white paper on rebuilding a Python and Dash supply chain dashboard: design choices, linked-view architecture, misleading numbers and how we tested it."
content_type: "article"
source: "Local"
tags: ["Data Visualization", "Dashboard Design", "Python", "Dash", "Plotly", "Supply Chain Analytics", "Software Testing", "Data Storytelling"]
keywords: ["dashboard design white paper", "Python Dash dashboard architecture", "supply chain dashboard", "linked views", "honest data visualization", "testing dashboards", "Plotly dashboard"]
canonical_url: "https://sajidbashir24h.github.io/insights/articles/designing-honest-dashboards-supply-chain/"
---

Our first dashboard had no wrong numbers. It also had five market colors, a heatmap with 65 cells, a sidebar full of findings and notes explaining the notes. When it was reviewed against basic visualization guidelines, it fell short, and the review was right.

This paper is about the second attempt: what we changed, how the software works, and the day a correct number told a false story. A teammate and I built it at TU Wien. The [code is on GitHub](https://github.com/TuWienProjects/supply-chain-dashboard), and the [project page](/architectures/decision-intelligence/supply-chain-visual-analytics-dashboard/) has the short version.

{{< dashboard-before-after >}}

## The short version

- **The task:** answer five business questions about 180,519 order lines on one screen, for someone who has never seen the data.
- **The main design change:** one chart and one message per card. Everything else moved behind a toggle or into a tooltip.
- **The main engineering choice:** filter and KPI rules are plain Python, and one callback updates the whole screen together.
- **The main lesson:** a dashboard can be accurate and still mislead. Some of our most useful code decides when *not* to show a number.

## 1. Start with questions, not charts

The data is the public [DataCo Smart Supply Chain dataset](https://doi.org/10.17632/8gx2fvg2k6.5): orders from January 2015 to January 2018, shipped to 164 countries. It has enough columns to fill twenty charts, which is the danger.

So we fixed five questions first, and every chart had to answer one of them:

1. Which countries bring the revenue, and at what margin?
2. How did revenue develop, and what changed?
3. Which products sell, and do any lose money?
4. Do discounts cause the losses?
5. Which deliveries arrive late, and by how much?

A chart that answered none of these was cut, however nice it looked.

## 2. Distrust the columns

Before drawing anything, we checked what the columns really mean. Four of them would have caused quiet errors:

| Looks like | Really is | What we did |
| --- | --- | --- |
| `Sales` is revenue | The value before discount | Used the value after discount |
| `Latitude` and `Longitude` locate the customer | They locate the store | Ignored them and mapped by destination country |
| Country names can be joined to a map | They are in Spanish | Mapped all 164 to ISO codes |
| Every line is a sale | 4.3% are cancelled or suspected fraud | Excluded by default, with a visible switch |

The file also contains customer names, addresses and passwords. The loader never reads those columns, and a test fails if one ever appears in the prepared data.

## 3. What we changed in the design

People compare positions and lengths more accurately than areas or shades of color. [Cleveland and McGill](https://doi.org/10.1080/01621459.1984.10478080) showed this in 1984, and our first version ignored it. Most of the redesign follows from that one result.

| First version | Final version | Why |
| --- | --- | --- |
| Map only | Map plus bars for the six largest countries | The map shows where, the bars show how much |
| Bars stacked in five colors | One line, with one row per market on request | A stack only makes its bottom layer easy to compare |
| Heatmap as the main view | Sorted bars, with the heatmap on request | Ranking is what people want first |
| 18 red bars of equal height | 18 dots | That was a lot of ink for "nothing changes" |
| Findings listed in a sidebar | Each finding is its chart's headline | Nobody should have to match text to charts |

Color got a strict rule: **one color, one meaning.** Blue is money. Red is late or losing money. Orange and purple are margin below and above average. Gray is everything else. In the first version, blue meant three different things.

The interaction follows [Shneiderman's](https://doi.org/10.1109/VL.1996.545307) well-known order: overview first, then zoom and filter, then details on demand.

## 4. What the data says

**Discounts are not the problem.** If discounts caused losses, the dots below would climb to the right. They don't.

{{< honest-dashboard-chart "discount" >}}

The correlation between discount and profit ratio is −0.002, which is as good as none. Yet the losses are real: together they cancel out 49% of the profit made on all other lines. A manager who cuts discounts to fix this would be solving the wrong problem.

**Late deliveries are a promise problem.** First Class promises one day and takes two, on every single line. Second Class takes four days on average, the same as Standard, but promises two. Across the larger regions, the late rate only varies from 55% to 60%. In this data the shipping mode matters and the destination hardly does.

**The revenue drop has a clear shape.** From October 2017, orders contain one item instead of three. The number of orders did not fall. Without that detail, the chart looks like customers leaving.

## 5. How the software works

The dashboard is written in Python with Dash and Plotly. The source is about 2,600 lines including tests.

```text
click or filter ──► selection store ──► main callback ──► 5 KPI cards
                                             │            5 charts
                                       filters.py         5 headlines
                                    (plain Python rules)
```

### A chart must not filter itself

Every view reacts to a click in every other view. The obvious implementation applies all selections to all charts, and it breaks quickly: click *First Class*, and the delivery chart shrinks to one bar with nothing to compare it to.

So each view declares which selections belong to it, and ignores those:

```python
VIEW_SELECTIONS = {
    "map": {"country"},
    "trend": {"months"},
    "heatmap": {"category"},
    "delivery": {"mode", "region"},
    "discount": set(),
}

def data_for_view(df, base_mask, selection, view):
    """Rows a view should show: filters + all selections except its own."""
    return df[base_mask & selection_mask(df, selection, ignore=VIEW_SELECTIONS[view])]
```

The clicked chart keeps all its bars and highlights one. Everything else follows.

### Update together or not at all

Headlines once had their own callback. On a busy computer, a new headline could appear above an old chart. It lasted a moment, but for that moment the screen was lying. Now KPIs, charts and headlines are outputs of a single callback, so they change together.

The price is that every click asks for all five charts. We keep finished figures in a small in-memory cache, so flipping a toggle recalculates only the chart that changed. This works because the data is read-only and the app serves one person. A hosted version for many users would need [a different approach to shared state](https://dash.plotly.com/sharing-data-between-callbacks).

### Headlines that know when to be quiet

"8 categories bring 85% of revenue" was checked on the full data. Filter to one country and one month, and it may no longer hold. So as soon as anything is filtered, each headline changes from a finding to a neutral question: "What sells, at what margin?"

### One file, no internet

The reviewers had to run the dashboard without installing Python. PyInstaller packs the interpreter, data, font and map shapes into one Windows file of about 64 MB. Everything it needs is inside, and a test checks that the app code loads nothing from the web.

## 6. When a correct number tells a false story

This bug taught us the most. Select Africa, and the revenue card said **−87.8% in 2017**. The arithmetic was perfect. The message was nonsense.

{{< honest-dashboard-chart "africa" >}}

The company served its markets one after another, and Africa had orders for only six months. The fix is a single condition: show a yearly change only if both years have orders in all twelve months. For any single market, the card now shows no yearly change, because no fair comparison exists.

No unit test had caught it, because nothing was miscalculated. We found it by looking at the screen and asking whether we would believe it.

## 7. How we tested it

| Layer | What it catches |
| --- | --- |
| 143 automated tests | Wrong totals, broken filters, crashes on empty data |
| Design rules as tests | A second meaning for a color, weak contrast, an axis that skips zero |
| Independent recalculation | Shared mistakes: separate code recomputed values from the raw CSV for hundreds of random filter combinations |
| Findings on two random halves | Patterns that only exist by chance |
| Real browser checks | Overlapping labels, cut-off text, charts that render blank |

Turning design rules into tests was the part I would repeat on any project. "Text needs enough contrast" is easy to agree on and easy to forget. As a test, using the [WCAG threshold](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) of 4.5 to 1, it can't be forgotten.

The last row earned its place too. One test confirmed that an empty chart contained the text "No matching records". It passed. On screen, the message sat outside the visible area and the card was blank. **A test that checks the code is not a test of what people see.**

## 8. What this does not show

- **The data is too tidy to be a real carrier.** All 26,513 First Class lines take exactly two days, and Second Class is spread almost evenly over two to six. It looks generated by a rule. The method carries over to real data; the delivery findings should not.
- **"Not linked to discounts" is not an explanation.** The data has no cost breakdown, so we can say what does not explain the losses, not what does.
- **Small countries are noisy.** A striking margin on the map can be chance. We gray out countries below 100 lines and show the count in the tooltip, but a sharper version would show uncertainty directly.
- **We did not run a user study.** The design follows published guidelines and review feedback, not measured reading times.

## 9. A checklist you can reuse

Before you share a dashboard:

- [ ] Can you say which question each chart answers?
- [ ] Does each color mean exactly one thing?
- [ ] Does the headline state the finding, and is it still true after filtering?
- [ ] Are both sides of every comparison complete?
- [ ] Does the reader see how many records are behind a number?
- [ ] What does the screen show when nothing matches?
- [ ] Has someone recalculated the key numbers with separate code?
- [ ] Has someone who didn't build it looked at it?

## Closing thought

The second version shows less than the first and says more. Getting there took more engineering, not less: rules for when to stay quiet, tests for things people normally check by eye, and the willingness to throw away charts that worked.

If your team has a dashboard that is correct but nobody uses, [I'd like to hear about it](/contact/).

## Sources

- Constante, F. et al. (2019). [DataCo Smart Supply Chain for Big Data Analysis](https://doi.org/10.17632/8gx2fvg2k6.5), version 5. Mendeley Data.
- Cleveland, W. S. and McGill, R. (1984). [Graphical Perception](https://doi.org/10.1080/01621459.1984.10478080). Journal of the American Statistical Association.
- Shneiderman, B. (1996). [The Eyes Have It](https://doi.org/10.1109/VL.1996.545307). IEEE Symposium on Visual Languages.
- W3C. [Understanding WCAG 2.2: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
- Plotly. [Dash: Sharing Data Between Callbacks](https://dash.plotly.com/sharing-data-between-callbacks).
- Project source code: [TuWienProjects/supply-chain-dashboard](https://github.com/TuWienProjects/supply-chain-dashboard).
