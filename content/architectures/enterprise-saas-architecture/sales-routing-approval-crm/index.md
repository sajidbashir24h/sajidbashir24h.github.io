---
title: "Customizing a Sales Routing and Approval CRM"
project_id: "sales-routing-approval-crm"
seo_title: "Sales Routing and Approval CRM"
date: 2026-07-05
description: "A CRM case study covering lead stages, quality and capacity routing, SLA escalation, deal approvals, email automation, dashboards, forecasts, and audit logs."
categories: ["Enterprise SaaS Architecture"]
category_slug: "enterprise-saas-architecture"
technologies: ["SuiteCRM", "PHP", "MySQL", "Logic Hooks", "SMTP", "Custom Dashboards"]
industries: ["Sales Operations", "CRM", "Professional Services"]
capabilities: ["Lead Routing", "Sales Pipeline", "Approval Automation", "SLA Management", "Email Automation", "Forecasting"]
tags: ["SuiteCRM customization", "lead routing automation", "sales approval workflow", "CRM SLA escalation", "sales pipeline dashboard"]
featured: true
focus: "Capacity-aware lead routing and governed deal progression"
evidence: "2026"
visual_case: true
---

> **Confidentiality notice:** Organization, teams, representatives, leads, contacts, opportunities, values, communications, approval thresholds, and production configuration are excluded. The workflow uses synthetic examples.

## Customization scope

The CRM introduced custom lifecycle stages, automated lead routing, department and team visibility, high-value deal approval chains, SLA warnings and escalation, follow-up scheduling, email template orchestration, pipeline health dashboards, forecasting, activity history and immutable field-change audit.

{{< systems-exhibit type="crm" >}}

## Routing engine

Incoming leads were evaluated by source, quality score and available representative capacity. Eligible owners entered a round-robin pool to avoid concentrating new work. Assignment retained the rule and decision context so managers could explain why a lead moved.

```text
lead created → normalize source and score → eligible team
             → capacity filter → round-robin assignment
             → SLA timer → warning → manager escalation
```

The routing engine used SuiteCRM modules, Studio configuration and Logic Hooks rather than direct core modifications where possible. Indexes on assignment, status and creation date supported representative lists.

## Roles and approval authority

Representatives managed assigned leads and opportunities. Managers accessed their team and approved configured deal levels. Directors or executives handled higher materiality thresholds. Support and operations remained department-scoped. Administrators configured modules and rules but audit history captured sensitive changes.

Approval thresholds in the private source were examples and remain configurable; the public case does not claim specific production values.

## Automation and reporting

Field changes could trigger workflow rules, follow-up tasks, conditional notifications and templated emails. Email variables were server-generated and templates passed review for compliance/unsubscribe behavior. Approval notifications used queues. Pipeline summaries were cached and invalidated on stage changes.

Dashboards covered stage distribution, conversion, SLA state, forecast, team activity and manager review. Analytical summaries never replaced opportunity history.

## Challenges and alternatives

Capacity-aware routing is fairer than simple round-robin but depends on accurate workload signals. Predictive lead scoring can improve prioritization but needs evaluation and bias controls. A custom CRM offers complete control but sacrifices the ecosystem and upgrade path of SuiteCRM. Logic Hooks and isolated extensions preserved maintainability while meeting the workflow requirement.

## Production-hardening pass

The final SuiteCRM customization record adds case queues, stage-dependent field layouts, territory/team visibility, configurable validation rules, approval checklists, and SLA pause/resume behavior. Server-side Logic Hooks enforced required-field and dependency rules even when requests bypassed the browser. Approved records became locked except through an auditable reversal path.

Case clocks started at creation, paused only in configured waiting states, and emitted warning and breach events. Approval queues were materialized for fast manager review; rule definitions were cached and invalidated on administrative change. Async notifications stayed downstream of the committed CRM transition.

AI lead scoring and text suggestions were pilot/optional fields in the source, so they are not claimed as operational intelligence. Example thresholds, deal values, KPI results, and business impact are also excluded. This evidence improves the same SuiteCRM case rather than creating a duplicate customization page.

## Verification and CRM upgrade safety

Routing tests fixed source, score, team, capacity and existing assignment to make decisions reproducible. Concurrency tests verified that two simultaneous leads did not select the same “next” representative incorrectly. Approval tests covered exact threshold boundaries, delegation, rejection, resubmission and attempts to bypass the UI.

Logic Hooks were kept small and guarded against recursive updates. Long-running notification or report work moved to scheduled/queued execution. Custom fields and modules were documented so platform upgrades could compare extension points rather than diffing modified core files.

Operational metrics included unassigned lead age, routing fallback rate, reassignment frequency, SLA warning/escalation volume, approval cycle time and stage reversal. These measures exposed workflow health without declaring raw activity to be sales performance.
