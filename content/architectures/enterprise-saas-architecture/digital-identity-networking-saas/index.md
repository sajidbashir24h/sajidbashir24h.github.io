---
title: "Building a Digital Identity and Networking SaaS"
project_id: "digital-identity-networking-saas"
seo_title: "Digital Identity SaaS Architecture"
date: 2026-07-05
description: "Digital identity SaaS architecture for profiles, QR and NFC sharing, lead capture, appointments, subscriptions, analytics, and custom domains."
categories: ["Enterprise SaaS Architecture"]
category_slug: "enterprise-saas-architecture"
technologies: ["Laravel 11", "PHP 8.2", "MySQL 8", "Redis", "Vue.js", "Tailwind CSS", "AWS S3", "Pusher"]
industries: ["Professional Services", "Networking", "SaaS"]
capabilities: ["Digital Identity", "QR and NFC", "Lead Capture", "Appointment Booking", "Subscription Billing", "Custom Domains"]
tags: ["digital vcard SaaS", "NFC business card platform", "professional networking software", "QR lead capture", "multi tenant identity platform"]
featured: true
focus: "Shareable identity that converts attention into permissioned relationships"
evidence: "2023-2025"
visual_case: true
---

> **Confidentiality notice:** Product and company identities, users, cards, leads, appointments, orders, domains, transactions, analytics records, credentials, and production metrics are excluded. Interface data shown below is synthetic.

## From a card to a relationship system

This project turned a static contact page into a multi-tenant professional identity platform. A subscriber could compose branded digital cards, publish them through a short URL, QR code, or activated NFC product, receive permissioned inquiries, expose appointment availability, and understand engagement without mixing one tenant's records with another's.

{{< domain-canvas type="identity" >}}

The delivery period was **2023–2025**. Scope included the profile builder, reusable templates, contact export, galleries and services, lead forms, appointment slots, notification delivery, subscription entitlements, custom domains, physical NFC ordering, payment adapters, and aggregated engagement reporting.

## Product surfaces and ownership

| Surface | State it owned | Important rule |
|---|---|---|
| Card studio | profile sections, theme, media, visibility | every mutation is tenant-scoped |
| Sharing layer | short URL, QR artifact, NFC activation | an NFC target activates only after the order gate |
| Relationship desk | leads, source, status, export | capture and export follow consent and plan policy |
| Appointment desk | availability, time zone, booking state | overlapping slots are rejected atomically |
| Commerce | product, order, payment callback | the gateway is evidence, not the local order state |
| Analytics | scan events and summaries | duplicate-like activity is filtered before aggregation |

The public read path stayed deliberately lighter than the authenticated management path. Published profile metadata and generated QR/VCF artifacts were cacheable; card edits invalidated the affected cache. Media lived in object storage, while asynchronous queues handled email, SMS, and analytics aggregation.

## Entitlements, tenancy, and trust boundaries

Administrators managed plans, templates, moderation, orders, and platform configuration. Subscribers controlled only their cards, leads, schedules, campaigns, and domains. Visitors accessed published profile fields and could submit explicitly offered forms. Feature limits were evaluated at the action boundary—creating another card, exporting leads, or enabling a domain—not merely hidden in the interface.

Custom domains followed a verification workflow before dynamic routing was enabled. User-authored HTML was sanitized, public forms used server-side validation and bot protection, payment providers retained card details, and sensitive administrative actions remained auditable.

```text
request host → verified-domain lookup → tenant/card resolution
             → publication policy → cached profile response
             → asynchronous, minimized engagement event
```

## Integrations and failure behavior

The implemented stack used Laravel 11 and PHP 8.2, MySQL 8, Blade, Vue.js, Alpine.js, Tailwind CSS, Redis, AWS S3, Pusher, SMTP/Mailgun, Twilio, mapping, and seven documented payment adapters. Provider-specific payloads were translated behind a common payment boundary. Callbacks had to map to an existing local transaction and remain safe when delivered more than once.

If notification delivery failed, the lead or booking remained recorded and the job could retry. If analytics processing lagged, profile delivery continued and dashboards showed older aggregates. If DNS verification expired or no longer matched, custom routing could be suspended without deleting the card. These separations kept secondary services from blocking the identity experience.

## Engineering decisions and alternatives

Generating VCF and QR artifacts on every request is simple but wasteful; persisted artifacts with edit-triggered invalidation reduced repeated work. Direct gateway conditionals are quick initially but become fragile across several providers; adapter boundaries kept currency, callback, and error semantics isolated. A single flexible profile document could simplify storage, but explicit relational ownership made leads, appointments, orders, and reporting safer to query and authorize.

Tests covered tenant crossover attempts, plan boundaries, malformed profile content, QR/VCF invalidation, duplicate payment callbacks, NFC activation order, domain verification, time-zone conversion, slot contention, failed notifications, and analytics replay. Operational signals included cache age, queue delay, callback failures, domain-verification status, booking conflicts, and aggregation freshness.

## Capability created

The result was not simply an online business card. It was a controlled digital-identity product connecting discovery, contact exchange, appointment intent, physical touchpoints, commerce, and measurable follow-up while keeping tenant boundaries and provider failures explicit.
