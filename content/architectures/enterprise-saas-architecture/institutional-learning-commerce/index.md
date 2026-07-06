---
title: "Operating a Multi-Tenant Learning and Course Commerce Platform"
project_id: "institutional-learning-commerce"
seo_title: "Learning Commerce Architecture"
date: 2026-07-05
description: "Architecture for tenant-isolated learning, assessments, live instruction, course checkout, credentials, and instructor settlement workflows."
categories: ["Enterprise SaaS Architecture"]
category_slug: "enterprise-saas-architecture"
technologies: ["Laravel 8", "PHP", "MySQL", "Redis", "Livewire", "Laravel Passport", "Pusher", "BigBlueButton", "Zoom", "Vimeo", "AWS S3"]
industries: ["Education", "Professional Training", "Learning Commerce"]
capabilities: ["Multi-Tenancy", "Course Delivery", "Assessment", "Payment Orchestration", "Instructor Payouts", "Credentialing"]
tags: ["multi tenant LMS architecture", "course commerce", "learning platform payments", "assessment workflow", "instructor payout system"]
featured: true
focus: "Learning state and money movement under one tenant boundary"
evidence: "2022-2024"
visual_case: true
---

> **Confidentiality notice:** Product and institution identities, domains, learners, instructors, course material, credentials, payment records, provider secrets, infrastructure, and commercial figures are removed. All labels and activity shown below are synthetic.

## A learning institution is more than a course library

During **2022–2024**, this platform joined tenant provisioning, course authoring, lessons, enrollment, assessments, live teaching, communication, checkout, instructor settlement, transcripts, and certificates. Institution administrators configured their space; instructors published and graded; learners enrolled and progressed; finance operators reviewed transactions and payouts; platform administrators managed tenants and system policy.

<section class="ilc-scene" data-visual-scene="learning-commerce-campus" aria-label="Animated learning commerce architecture">
<h3>The campus circuit</h3><div class="ilc-track"><b>Tenant</b><i></i><b>Course</b><i></i><b>Enroll</b><i></i><b>Learn</b><i></i><b>Assess</b><i></i><b>Credential</b></div>
<div class="ilc-panels"><article><small>CONTROL PLANE</small><strong>domain → tenant context → scoped query</strong></article><article><small>LEARNING PLANE</small><strong>lesson → attempt → grade → progress</strong></article><article><small>COMMERCE PLANE</small><strong>checkout → verified callback → access → payout</strong></article></div>
</section>
<style>.ilc-scene{margin:2rem 0;padding:1.5rem;border-radius:2rem;background:#092f2c;color:#f7f0d5;overflow:hidden}.ilc-scene h3{color:#ffe09b}.ilc-track{display:flex;align-items:center;gap:.55rem;overflow:auto;padding:1rem 0}.ilc-track b{min-width:6rem;padding:.7rem;text-align:center;border:1px solid #7fe3c5;border-radius:50%;background:#123f3b}.ilc-track i{min-width:2rem;height:2px;background:#ffb86b;animation:ilcPulse 1.8s infinite}.ilc-panels{display:grid;grid-template-columns:repeat(3,1fr);gap:.8rem}.ilc-panels article{padding:1rem;border-left:4px solid #ffb86b;background:#fff1}.ilc-panels small,.ilc-panels strong{display:block}.ilc-panels small{color:#8ff1d4}@keyframes ilcPulse{50%{transform:scaleX(.35);opacity:.4}}@media(max-width:700px){.ilc-panels{grid-template-columns:1fr}}@media(prefers-reduced-motion:reduce){.ilc-scene *{animation:none!important}}</style>

## Ownership, modules, and gates

Laravel modules owned tenant resolution, users and roles, courses and lessons, enrollment, quizzes, communication, payment methods, checkouts, settlement, certificates, and reporting. MySQL was the system of record; Redis supported cache, sessions, and queues; Blade and Livewire served the interface; Passport exposed OAuth-protected APIs; Pusher/Echo handled live notifications. Documented teaching and media boundaries included BigBlueButton, Zoom, Vimeo, protected video delivery, S3-backed files, and multiple payment providers behind a common gateway layer.

| State owner | Important gate | Failure behavior |
|---|---|---|
| Tenant middleware | Active tenant must resolve before any scoped model query | Unknown or inactive tenant is rejected; no fallback tenant |
| Enrollment service | Free entitlement or verified payment is required | Failed checkout stays retryable and does not grant course access |
| Assessment engine | Attempt rules, timing, question type, and grading path apply | Objective answers auto-grade; essays remain in a manual queue |
| Credential service | Required lessons and assessment conditions must be complete | Rendering is queued; a failed PDF job can retry without changing eligibility |
| Settlement service | Only completed, attributed order items enter payout calculation | Failed payout remains reconcilable and cannot rewrite the checkout |

Tenant-scoped users, courses, enrollments, attempts, grades, orders, gateway events, payouts, and credentials formed the principal data domains. Shared-database scoping and optional separate connections were documented strategies. Credentials were encrypted and hidden from serialization; provider callbacks required signature validation. Role checks separated platform administration, institution administration, instructor activity, learner records, and finance operations.

## Transaction and recovery model

Checkout began as pending. A provider redirect or API request could move it to processing, but only a validated callback completed it. Completion created enrollment and settlement work; repeated callbacks therefore needed an idempotent transaction reference. Timeouts left the local order pending for callback or reconciliation rather than assuming failure. Queue retries covered mail, webhook work, exports, and certificate rendering. Backups, audit records, payment-event history, and explicit status transitions provided recovery evidence.

Catalog reads used eager loading, pagination, tenant-setting caches, and media delivery outside the application path. Queue separation kept webhooks and learner-facing notifications ahead of exports. Testing covered tenant leakage, expired subscriptions, role boundaries, question grading, duplicate callbacks, payment failure, payout retry, live-session failure, cache invalidation, and credential regeneration. Useful signals included queue age, failed callbacks, pending-order age, grading backlog, cache hit rate, and credential-job failures.

The alternative of separate applications per institution offers strong isolation but multiplies upgrades. One shared schema is operationally simpler but demands exhaustive tenant scoping. The implemented design supported both isolation strategies; moving settlement to a dedicated ledger would be a future hardening option, not a claimed feature.

The delivered capability was a coherent learning operation where access, evidence, communication, and commerce shared explicit ownership and recoverable state. Explore the [architecture catalog](/architectures/), [transaction-state guidance](/insights/articles/transaction-state-machines/), [services](/services/), or [discuss a platform](/contact/).
