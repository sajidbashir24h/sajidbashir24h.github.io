---
title: "Event Time, Arrival Time, and the Systems Between Them"
seo_title: "Event-Time Systems"
date: 2026-07-05
description: "A practical architecture guide to ordering, lateness, deduplication, freshness, and reconciliation in streaming market, IoT, and operational systems."
content_type: "article"
source: "local"
tags: ["Event-Driven Architecture", "Streaming Data", "IoT", "Realtime Systems", "Data Engineering"]
---

A market trade occurs at the exchange before it reaches a chart. A student boards a bus before the RFID event reaches the server. A restaurant accepts an order before a kitchen display renders it. These systems have at least two clocks: when the domain event happened and when software observed it.

{{< insight-lens type="events" >}}

## The late event is not necessarily wrong

Networks retry, devices buffer, browsers pause, and queues reorder work. Sorting only by arrival time can place a valid earlier event after a later one. Event time preserves domain sequence; arrival time measures transport behavior. Both should be recorded.

For aggregation, the system needs a lateness policy. A one-minute market candle may accept corrections for a bounded interval. A safety alert may be processed immediately even if its timestamp is late, while clearly recording the delay. There is no universal window: consequence and reversibility determine the policy.

## Identity before order

Deduplication requires event identity. Provider event IDs are ideal when stable. Otherwise, a carefully chosen composite key can combine source, subject, timestamp, type, and sequence. Payload hashes help but can accidentally merge legitimately repeated events.

Idempotency belongs at the state-change boundary. Receiving the same payment callback, RFID read, or order update twice should not create two commitments. Store the processed identity and resulting action together whenever possible.

## Freshness is a product feature

Interfaces often display the latest known value without explaining how old it is. That turns stale data into false confidence. A tracking map should show when the device last reported. A market terminal should expose disconnection. A kitchen screen should identify delayed synchronization.

Useful freshness metadata includes event time, ingestion time, processing time, source status, and reconciliation state. Product language can simplify these signals without hiding them.

## Reconciliation closes the gap

Streams are fast but imperfect. Periodic reconciliation compares the operational projection with an authoritative source: historical market bars, device journey records, provider orders, or payment settlements. Differences produce accountable repair work rather than silent drift.

This suggests a practical dual design:

- the streaming path optimizes timely reaction;
- the reconciliation path optimizes eventual correctness.

## Watermarks, late data, and modern stream processing

At larger scale, a watermark expresses how far a processor believes event time has progressed. Apache Flink's [watermark documentation](https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/datastream/event-time/generating_watermarks/) pairs timestamp assignment with a watermark strategy and supports bounded out-of-order processing. The boundary is an operational policy, not a fact of nature.

```text
maximum observed event time: 10:04:30
allowed out-of-order bound:         20s
current watermark:            10:04:10
```

An event at 10:04:18 can still update its window. An event at 10:03:40 is late relative to this policy and needs an explicit path: discard, side output, correction, or manual reconciliation. Financial, safety, and billing domains usually require correction evidence rather than silent discard.

Idle sources matter. One quiet partition can hold a global watermark behind unless the platform marks it idle or aligns active sources. Conversely, aggressive watermarks produce low latency but classify more valid data as late. Track this trade-off with a lateness histogram, correction count, and window-finalization delay.

## Observability across clocks

Measure source-to-ingestion delay, queue delay, processing delay, end-to-end latency, duplicate rate, late-event rate, stale subjects, and reconciliation differences. A single average latency hides the precise failure operators need to understand.

## Reference architecture and test plan

```text
source adapter → envelope validation → durable queue
              → event-time processor
                  ├─ current projection
                  ├─ late-event side output
                  └─ processing record
              → API / alert / analytical sink
              ↘ scheduled reconciliation
```

An envelope should carry event ID, source, subject, event type, event time, schema version, and correlation context. Schema compatibility rules matter: adding an optional field is different from changing the meaning of an existing field.

Late-event treatment depends on consequence. A market candle can be revised; a delayed safety event should still be processed with visible lateness; an obsolete kitchen command should reconcile against current order state; a financial correction should append rather than overwrite history.

Test duplicated events, reordered sequences, clock skew, idle partitions, reconnect bursts, poison payloads, schema upgrades, time-zone boundaries, and replay after restoration. A recovery test should prove that replayed state matches an expected authoritative projection—not merely that the worker restarts.

Real-time architecture is not a promise that everything is instantaneous. It is a discipline for preserving meaning while events travel through unreliable time.
