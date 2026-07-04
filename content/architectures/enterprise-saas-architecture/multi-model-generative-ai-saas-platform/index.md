---
title: "Engineering a Multi-Model Generative AI SaaS Platform"
project_id: "multi-model-generative-ai-saas-platform"
seo_title: "Multi-Model AI SaaS Architecture"
date: 2026-07-04
description: "A multi-model AI SaaS architecture for policy routing, usage metering, asynchronous workloads, billing controls, and reliable operations."
categories: ["Enterprise SaaS Architecture"]
category_slug: "enterprise-saas-architecture"
technologies: ["Laravel", "PHP", "PostgreSQL", "MySQL", "Redis", "AWS Bedrock", "OpenAI API", "Anthropic API", "Stripe", "Docker"]
industries: ["Artificial Intelligence", "SaaS", "Marketing Technology"]
capabilities: ["Multi-Model AI", "Usage Metering", "SaaS Architecture", "Payment Webhooks", "Queue Design", "Observability"]
tags: ["generative AI SaaS architecture", "multi-model LLM integration", "AI usage metering", "LLM routing", "Laravel SaaS", "AI platform engineering"]
featured: true
focus: "Multi-model AI SaaS evolution"
evidence: "Multi-year production engineering"
---

> **Confidentiality notice:** This case study is intentionally anonymized under confidentiality and NDA obligations. Product and company names, commercial figures, customer information, URLs, screenshots, proprietary prompts, and identifying implementation details have been removed or generalized.

## Executive summary

A commercial generative AI application began with a direct connection to one language-model provider and a straightforward subscription model. As customer needs expanded, that simple integration became a platform problem: different models served different modalities and price points; long-running work needed reliable queues; usage had to reconcile with entitlements; and payment events had to change access without creating duplicate credits or inconsistent states.

The engineering work evolved the application into a provider-independent SaaS architecture. A normalized request contract separated product features from model APIs. Policy-based routing selected an eligible provider and model. A usage ledger recorded reservations and final consumption. Asynchronous workers handled image, document, audio, and long-form generation. Billing adapters normalized gateway events before changing entitlements.

The important result was not the number of models connected. It was a system that could change providers, plans, and product capabilities without letting those changes leak through every feature.

## The engineering problem

Direct model integration works well for an early product, but it creates structural coupling as the product grows. Each new provider introduces different authentication, model names, parameters, response shapes, streaming behavior, errors, rate limits, and usage units.

Five concerns had become entangled:

1. **Capability selection:** the product needed text, image, audio, vision, document, and code workflows rather than one generic generation endpoint.
2. **Commercial eligibility:** plans, teams, purchased credits, and administrative limits determined what a request could use.
3. **Provider variability:** model availability, latency, quotas, failures, and cost changed independently of the product UI.
4. **Execution duration:** some requests could stream interactively; others needed durable background processing and status recovery.
5. **Financial correctness:** access and consumption had to remain consistent across retries, webhook redelivery, refunds, and mid-cycle plan changes.

A larger controller or a growing set of provider-specific conditionals would have made every addition riskier. The solution required explicit boundaries.

## Platform architecture

{{< genai-platform-flow >}}

The synchronous API path remained small: authenticate the actor, validate the feature request, resolve entitlements, reserve an allowance, and dispatch work. Execution then followed either a streaming adapter or a durable job path. Both paths produced the same normalized result and finalized the usage reservation.

This shape isolated three forms of change:

- product features changed above the orchestration boundary;
- model providers changed behind adapters;
- pricing and plans changed inside entitlement and ledger policies.

## Provider-independent generation contracts

The central design decision was to model a generation request in product language rather than provider language. The contract described the required capability, content, response mode, quality tier, and operational context. Provider-specific parameters were added only after a route was selected.

```php
final readonly class GenerationRequest
{
    public function __construct(
        public string $capability,
        public array $input,
        public string $responseMode,
        public string $qualityTier,
        public string $workspaceId,
        public string $idempotencyKey,
    ) {}
}
```

Every adapter returned a normalized result containing content references, provider usage, latency, finish state, and a trace identifier. This prevented downstream features from parsing a different response format for every model family.

The abstraction deliberately did **not** pretend all models were identical. Provider-specific capabilities remained visible in a capability registry. The common contract standardized orchestration; it did not erase meaningful differences.

## Policy-based model routing

Routing was treated as a constrained policy decision, not a random fallback chain. A candidate model first had to satisfy hard constraints: capability, plan eligibility, region or privacy policy, context requirements, and current availability. The router could then rank eligible candidates using configurable operational signals.

{{< model-routing-demo >}}

The policy returned both the selected route and a reason code. Recording that reason made cost investigations and support cases substantially easier than reconstructing a decision from provider logs.

Fallbacks were narrow. A failed request could move to a compatible provider only when response semantics and data-handling policy permitted it. Image, structured-output, tool-use, and fine-tuned workflows often required different fallback rules.

## Reserving usage before execution

AI consumption is awkward to meter because the final cost is unknown when work starts. Charging only after completion permits concurrent requests to exceed an allowance. Deducting an estimate without reconciliation gradually corrupts balances.

The platform used a reservation pattern:

1. estimate the maximum permitted usage for the request;
2. atomically reserve that allowance against the workspace entitlement;
3. execute the request with a stable idempotency key;
4. record provider-reported consumption;
5. finalize the reservation and release the unused amount;
6. void or expire abandoned reservations through a reconciliation process.

The append-oriented ledger preserved why a balance changed instead of storing only the latest total. Corrections became compensating entries, making support investigations and billing reconciliation safer.

```text
available = grants + purchases + adjustments
          - finalized_usage - active_reservations
```

This design separated commercial units from raw provider units. A product credit could represent a controlled internal value while the ledger retained provider tokens, images, seconds, or other usage for operational analysis.

## Durable execution for long-running work

Interactive chat benefited from streaming, but document ingestion, image processing, audio generation, and long-form composition could exceed a normal request lifetime. Those workflows entered a queue with explicit state transitions:

```text
accepted → reserved → queued → running → completed
                              ↘ retrying ↗
                              ↘ failed → reconciled
```

Jobs carried an idempotency key, immutable request reference, workspace scope, selected route, and reservation identifier. Retries reused that identity rather than creating new consumption records.

Workers applied bounded exponential backoff for transient failures and sent exhausted jobs to a reviewable failure state. A scheduler reconciled jobs stuck beyond their expected execution window. This made “the provider timed out after accepting work” an operable state rather than a silent billing anomaly.

## Billing and entitlement boundaries

Payment gateways were integrated through adapters that normalized events into a small internal vocabulary: payment confirmed, subscription changed, renewal failed, refund recorded, or entitlement ended.

Webhook processing followed four rules:

- verify the provider signature before parsing business fields;
- store the external event identifier under a uniqueness constraint;
- acknowledge duplicate delivery without repeating the state transition;
- update subscription state and entitlement grants in one controlled transaction.

The payment event did not directly enable individual product features. It changed an entitlement record; feature policies read that record. This prevented gateway-specific logic from spreading into controllers and templates.

## Security and tenant isolation

Workspace identity was derived from the authenticated principal, never trusted from a client-supplied identifier. Authorization applied before retrieval, generation-history access, asset download, or usage reporting.

Sensitive provider credentials remained server-side and were referenced through configuration rather than stored in content or job payloads. Logs captured provider, model, trace, status, timing, and usage while excluding prompts and generated content by default. Where operational review required content access, retention and access were explicit.

Administrative controls covered model availability, plan eligibility, rate limits, and provider health. They did not expose raw provider secrets through the application interface.

## Observability as a product capability

HTTP success alone could not describe whether a generation workflow succeeded. The operational model connected technical and commercial signals:

| Signal | Engineering question |
|---|---|
| Route decision | Why did this workspace receive this model? |
| Queue time | Is capacity or provider latency delaying work? |
| Completion state | Did the user receive a usable result? |
| Provider usage | What did the upstream service report? |
| Ledger finalization | Was consumption reconciled exactly once? |
| Fallback reason | Which dependency or policy forced a route change? |
| Cost by capability | Is a product feature economically sustainable? |

Correlation identifiers connected the API request, queue job, provider call, generated asset, and ledger entries. This allowed support and engineering teams to follow one workflow without logging confidential content.

## Evolution without a rewrite

The platform changed incrementally. The existing provider was first placed behind the new adapter contract. A shadow normalization path verified that outputs and usage records remained compatible. New providers then entered through the capability registry. Usage reservations and normalized billing events followed as separate migrations.

That sequence reduced migration risk because each boundary could be observed before it became responsible for additional traffic. It also avoided the false economy of pausing product delivery for a wholesale rewrite.

## Trade-offs and rejected shortcuts

- **A universal provider interface can become a lowest-common-denominator API.** Capability metadata and typed extensions preserved provider strengths.
- **Dynamic routing complicates reproducibility.** Persisting the selected provider, model version, policy version, and reason code made a result explainable.
- **Reservations increase ledger complexity.** The alternative—overspending under concurrency or inaccurate deductions—was worse for a metered product.
- **Fallbacks can change output behavior.** They were allowed only within compatible policy groups and remained visible to operators.
- **Queues improve durability but add eventual consistency.** The interface needed honest progress, cancellation, and recovery states.
- **More providers do not automatically create resilience.** Shared cloud dependencies, regional policy, and semantic incompatibility still had to be considered.

## What this project demonstrates

This case study shows the engineering required after an AI prototype becomes a commercial system:

- separating product intent from provider APIs;
- routing by capability, entitlement, policy, and operational state;
- reconciling uncertain usage without losing financial correctness;
- designing retriable asynchronous workflows around idempotency;
- normalizing billing events before changing access;
- making model selection, cost, failure, and recovery observable;
- evolving a live platform through controlled boundaries rather than a disruptive rewrite.

## Discuss a similar platform

If an AI product is outgrowing direct model calls, unclear usage accounting, or provider-specific feature logic, [share the current architecture and constraint](/contact/). A focused platform review can identify the smallest boundary that creates room for reliable growth.
