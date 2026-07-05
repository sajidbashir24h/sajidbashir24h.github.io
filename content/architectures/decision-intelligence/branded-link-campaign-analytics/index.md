---
title: "Building a Branded Link and Campaign Analytics Platform"
project_id: "branded-link-campaign-analytics"
seo_title: "Branded Link Campaign Analytics"
date: 2026-07-05
description: "A link-management case study covering custom domains, campaigns, redirects, click attribution, bot controls, audience analytics, team access, and reporting."
categories: ["Decision Intelligence"]
category_slug: "decision-intelligence"
technologies: ["PHP", "MySQL", "In-Memory Counters", "Materialized Analytics", "DNS Verification"]
industries: ["Marketing", "Analytics", "SaaS"]
capabilities: ["URL Shortening", "Custom Domains", "Campaign Attribution", "Click Analytics", "Team Collaboration", "AI Suggestions"]
tags: ["branded URL shortener", "campaign link analytics", "custom domain short links", "click attribution platform", "marketing link management"]
featured: true
focus: "Fast redirects with governed campaign evidence"
evidence: "2026"
visual_case: true
---

> **Confidentiality notice:** Product, customers, domains, destination URLs, campaign names, users, clicks, geography, devices, API keys, and production metrics are excluded. Link and click examples are synthetic.

## Product scope

The customization covered short-link generation, custom slugs and domains, campaign grouping, tags, role-aware team access, branded splash pages, click/referrer/geographic/device capture, materialized campaign reports, audit history and AI-assisted caption/tag suggestions.

{{< systems-exhibit type="links" >}}

## Redirect hot path

Redirects required a much smaller path than analytics dashboards:

```text
host + slug → cached link lookup → policy/expiry check
            → redirect response
            → asynchronous click event
```

Click logging did not block the redirect. In-memory counters and batched durable writes reduced database pressure. Hourly campaign summaries served reporting without scanning raw click events.

## Custom domain control

A domain became active only after ownership verification and plan/permission checks. DNS and resolved mapping were cached carefully, while configuration changes invalidated redirect state. TLS provisioning and domain abuse monitoring are necessary production concerns beyond simple DNS confirmation.

## Access and attribution

Marketers managed assigned campaign links. Team leads accessed detailed reporting. Administrators managed domains, plan capabilities and policy. Detailed click data remained more restricted than aggregate results.

Campaign identity was attached at link creation, making every eligible click attributable without parsing naming conventions. IP-based limits and bot signals protected counts from trivial inflation, but geography and device values were treated as approximate.

## AI boundary

Caption and tag suggestions could analyze destination metadata and campaign context, but suggestions remained editable and were not allowed to change the destination or publish automatically. Remote-page retrieval required URL validation to prevent server-side request forgery.

## Alternatives

Edge redirects offer lower global latency but complicate synchronized configuration and analytics. Application-server redirects are simpler but less scalable. Third-party shorteners reduce engineering but weaken custom governance, data control and white-label behavior. The project created a controlled middle layer for branded campaign operations.

## Abuse controls and analytical quality

Destination validation rejected unsafe schemes and blocked internal/private network targets when metadata retrieval was enabled. Slug creation enforced reserved words and uniqueness. Expired, disabled or policy-blocked links produced an intentional landing state rather than an ambiguous redirect.

Click records distinguished raw event, filtered/bot-likely event and reporting-eligible event. Repeated requests, known crawler signatures and impossible velocity informed filtering, but no single IP was treated as a person. Privacy retention and aggregation limited unnecessary granular tracking.

Verification covered redirect correctness, query-parameter policy, campaign ownership, domain takeover/reverification, cache invalidation and analytics replay. Operational metrics included redirect latency, missing-link rate, domain verification failure, event backlog, bot-filter share and aggregate reconciliation.
