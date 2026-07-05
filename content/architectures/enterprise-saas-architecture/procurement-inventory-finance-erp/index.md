---
title: "Modernizing Procurement, Inventory, Sales, and Finance in ERP"
project_id: "procurement-inventory-finance-erp"
seo_title: "Procurement and Finance ERP"
date: 2026-07-05
description: "An ERP case study covering purchase approvals, vendors, multi-warehouse stock, reservations, fulfillment, three-way matching, GL posting, and reporting."
categories: ["Enterprise SaaS Architecture"]
category_slug: "enterprise-saas-architecture"
technologies: ["webERP", "PHP", "MySQL", "Role-Aware Web UI", "Materialized Reports"]
industries: ["ERP", "Procurement", "Distribution"]
capabilities: ["Procurement", "Inventory", "Sales Orders", "Fulfillment", "Invoice Matching", "General Ledger"]
tags: ["webERP customization", "procurement approval workflow", "three way invoice matching", "multi warehouse inventory", "ERP finance integration"]
featured: true
focus: "Controlled procurement-to-pay and order-to-cash"
evidence: "2026"
visual_case: true
---

> **Confidentiality notice:** Organization, vendors, customers, products, warehouses, orders, invoices, ledger entries, thresholds, and production configuration are excluded. Values and flows are generalized.

## Operational objective

The webERP customization connected purchase requests, vendors, purchase orders, approval routing, multi-warehouse stock, sales orders, reservation, picking/packing, shipment, invoicing, payment terms, cost allocation, general-ledger posting and management reporting.

{{< systems-exhibit type="erp" >}}

## Domain ownership

Procurement owned purchase headers/lines, vendors and approval records. Inventory owned stock master, locations and immutable movements. Sales owned orders, lines and fulfillment state. Finance owned invoices, payments, GL entries and cost allocation. Approval rules connected commands without allowing one module to rewrite another's history.

## Control gates

Purchase authorization escalated by configurable materiality. Sales orders reserved available inventory and blocked overselling. Low-stock policy could propose a purchase order, but auto-creation still respected supplier, quantity and approval controls. Payment approval required a three-way match among purchase order, goods receipt and supplier invoice.

```text
ordered quantity/value
  ≈ received quantity/value
  ≈ invoiced quantity/value
        → tolerance decision → approve or exception queue
```

Invoice values locked after posting. Corrections used controlled reversal/adjustment rather than editing the posted record. Overrides required dual authorization and audit reason.

## Roles and usability

Procurement users managed vendors and purchase work. Warehouse users recorded receipts, moves and picks. Sales users managed customer orders and shipment context. Finance accessed invoice, payment and GL functions. Managers approved within their authority. Role-aware menus reduced accidental exposure without substituting for server authorization.

## Performance and alternatives

Warehouse stock summaries were cached but updated from durable movements. Pending approvals could be digested on schedule. End-of-day jobs materialized management dashboards. Transaction screens retained live authoritative queries.

A modern cloud ERP could replace customization but brings migration, licensing and process-fit costs. Separate best-of-breed procurement, WMS and accounting tools offer specialization but require robust integration and reconciliation. Extending webERP preserved existing data and user workflows while adding missing controls.

## Verification and reconciliation

Scenario tests followed one purchase from request through approval, partial receipt, supplier invoice, tolerance exception, payment and GL posting. Sales tests covered partial reservation, backorder, split shipment and cancellation. Inventory reconciliation compared movement-derived quantity with warehouse counts and required controlled adjustments for differences.

The three-way match supported configurable quantity/value tolerances rather than demanding impossible exactness for every supply category. Exceptions remained visible with owner, reason and next action. Approval delegation had effective dates and could not silently expand authority.

Key operational measures included unmatched invoice age, overdue approvals, reservation shortfall, negative-stock attempts, receipt-to-invoice variance and unposted financial documents. These were control indicators—not invented business savings.
