---
title: "Building a Real-Time Crypto Market Data Aggregator"
project_id: "realtime-crypto-market-aggregator"
seo_title: "Real-Time Crypto Market Data Case Study"
date: 2026-07-05
description: "A browser-based market data case study covering WebSocket ingestion, trade normalization, OHLCV aggregation, multi-timeframe charts, indicators, and replay."
categories: ["Decision Intelligence"]
category_slug: "decision-intelligence"
technologies: ["JavaScript ES6", "WebSockets", "HTML5", "CSS", "Canvas Charts", "Time-Series Aggregation"]
industries: ["Financial Markets", "Cryptocurrency", "Analytics"]
capabilities: ["Streaming Data", "OHLCV Aggregation", "Market Visualization", "Technical Indicators", "Historical Replay"]
tags: ["crypto market data platform", "WebSocket trading dashboard", "OHLCV JavaScript", "candlestick chart architecture", "real-time market analytics"]
featured: true
focus: "Streaming trades into decision-ready intervals"
evidence: "120+ hours | 2020-2021"
visual_case: true
---

> **Confidentiality notice:** Exchange credentials, deployment endpoints, private datasets, and operating identities are omitted. Prices and chart movements shown here are synthetic.

## The signal desk

{{< project-signature type="market" >}}
{{< project-deep-dive type="market" >}}

This project converted an unbounded stream of individual crypto trades into a responsive market view. It supported live tickers, candlestick and volume charts, multiple intervals, historical playback, and optional overlays such as moving averages and momentum indicators.

## From event stream to candle

```text
exchange event
   → validate timestamp, side, quantity, price
   → place trade in an interval bucket
   → update open / high / low / close / volume
   → seal completed bucket
   → redraw only the affected chart region
```

The aggregation clock used market-event timestamps rather than browser arrival time. That distinction prevents network jitter from rewriting interval boundaries. Late or repeated messages were identified before they could inflate volume or distort high/low values.

## The browser as a streaming client

Vanilla JavaScript kept the application portable. A connection manager handled open, message, error, retry, and resubscription states. An in-memory series supported the active view, while bounded history prevented a long-running tab from growing without limit. Chart updates were scheduled to protect the rendering thread during bursts.

### Data products

- live last-price and directional movement;
- OHLCV candles from one minute through longer horizons;
- buy/sell volume context;
- SMA, EMA, and RSI-like analytical overlays;
- historical playback for inspecting earlier market behavior;
- reconnect status so stale information was not presented as live.

## Correctness before decoration

The hardest bugs in a trading interface often look visually plausible. A malformed timestamp, duplicated event, or incomplete candle can still produce a beautiful chart. The implementation therefore separated feed normalization, bucket calculation, indicator computation, and drawing. Each layer could be checked with deterministic samples.

| Risk | Control |
|---|---|
| Connection loss | Backoff, resubscription, and an explicit stale-state indicator |
| Out-of-order events | Timestamp-aware placement and bounded reconciliation |
| Duplicate trades | Feed identifier or composite-event deduplication |
| Render overload | Batched drawing and capped in-memory history |
| Interval switching | Re-aggregation from normalized trades or trusted historical bars |

## Optimization work and alternatives

The first performance constraint was the browser rendering loop, not the arithmetic. Redrawing a complete candle series for every trade would make bursty feeds unstable. The client therefore updated the active candle incrementally, appended only at interval rollover, and could batch incoming trades into a single visual update window.

The working set was bounded to the latest candles for each timeframe. Older history could move to IndexedDB and load in chunks when the user panned backward. Typed-array storage remained an optimization for dense numeric series, trading developer convenience for lower memory overhead.

| Problem | Implemented response | Alternative |
|---|---|---|
| Feed interruption | Exponential reconnect, cached candles, and an explicit stale indicator | Multi-exchange failover improves availability but requires cross-venue normalization |
| Indicator cost | Update from the newest completed candle | Full-series recalculation is simpler but scales poorly |
| Deep history | Lazy chunks rather than loading the complete market | Server-generated bars reduce browser work but require backend infrastructure |
| Many concurrent viewers | Node.js fan-out with a Redis candle cache was the scaling path | Direct browser connections remain cheaper for a small read-only deployment |

Trading credentials and order execution stayed outside the MVP boundary, deliberately reducing security and regulatory exposure.

## Outcome

The result was a lean analytical terminal that demonstrated the complete streaming path—transport, normalization, aggregation, derived signals, and visual feedback—without requiring a heavy frontend framework. It remains a useful pattern for telemetry, IoT, operational monitoring, and any interface where high-frequency events must become stable time windows.
