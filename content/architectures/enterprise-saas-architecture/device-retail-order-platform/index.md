---
title: "Building a Device Retail Order and Fulfillment Platform"
project_id: "device-retail-order-platform"
seo_title: "Retail Order and Fulfillment Architecture"
date: 2026-07-05
description: "A custom retail platform connecting catalog discovery, stock reservation, checkout, payment evidence, fulfillment, returns, and moderated reviews."
categories: ["Enterprise SaaS Architecture"]
category_slug: "enterprise-saas-architecture"
technologies: ["PHP 7", "MySQL", "HTML5", "CSS3", "JavaScript", "jQuery", "Bootstrap 4", "SMTP"]
industries: ["Retail", "E-Commerce", "Consumer Electronics"]
capabilities: ["Product Catalog", "Inventory Reservation", "Checkout", "Order Tracking", "Returns", "Review Moderation"]
tags: ["retail ecommerce architecture", "inventory reservation", "order fulfillment workflow", "custom PHP commerce"]
featured: true
focus: "Preventing catalog, payment, and stock state from drifting apart"
evidence: "2020"
visual_case: true
---

> **Confidentiality notice:** Store, owner, customer, product, brand, order, address, payment, hosting, and financial identities are removed. The stock units and order below are synthetic.

## One order crosses five state machines

The **2020** custom PHP/MySQL storefront combined product discovery, specifications, comparison, wishlist, reviews, cart, guest and account checkout, payment options, stock control, order tracking, cancellation, returns, refunds, and administration. Customers browsed and ordered; catalog staff maintained products; fulfillment staff advanced shipments; support handled returns; administrators governed users, promotions, reviews, and reporting.

<section class="dro-scene" data-visual-scene="warehouse-pick-line" aria-label="Animated order and inventory board"><header><h3>ORDER / SYN-204</h3><span>synthetic demonstration</span></header><div class="dro-shelves"><b>CATALOG<small>visible</small></b><b>RESERVE<small>held</small></b><b>PAYMENT<small>verified</small></b><b>PICK<small>queued</small></b><b>SHIP<small>pending</small></b></div><div class="dro-stock"><i></i><i></i><i></i><i></i><i></i><strong>stock evidence moves once</strong></div></section>
<style>.dro-scene{margin:2rem 0;padding:1.3rem;background:#171717;color:#f5f0df;border-radius:.5rem;font-family:ui-monospace,monospace}.dro-scene header{display:flex;justify-content:space-between;border-bottom:2px solid #f5bf42}.dro-shelves{display:grid;grid-template-columns:repeat(5,1fr);gap:.5rem;margin:1rem 0}.dro-shelves b{padding:1rem .5rem;background:repeating-linear-gradient(135deg,#2a2a2a,#2a2a2a 8px,#222 8px,#222 16px);border:1px solid #777}.dro-shelves small{display:block;color:#f5bf42}.dro-stock{display:flex;align-items:center;gap:.45rem}.dro-stock i{width:1rem;height:1rem;background:#f36f56;animation:droMove 2.4s infinite}.dro-stock strong{margin-left:auto}@keyframes droMove{50%{transform:translateY(-8px);background:#61d095}}@media(max-width:700px){.dro-shelves{grid-template-columns:1fr 1fr}.dro-scene header{display:block}}@media(prefers-reduced-motion:reduce){.dro-scene *{animation:none!important}}</style>

## Data ownership and gates

Products, variants, categories, specifications, images, inventory movements, carts, orders, addresses, payment events, shipments, returns, coupons, and reviews were separate domains. The catalog projected sellable information; inventory remained authoritative for availability; the order captured price and item snapshots; external processors remained authoritative for card payment evidence.

| Gate | Rule | Recovery path |
|---|---|---|
| Reservation | Available stock must cover requested quantity | Expired or abandoned hold releases stock |
| Coupon | Active date, scope, and cart conditions must match | Reject without mutating cart totals |
| Payment | Verified provider result precedes paid state | Preserve pending order for callback or reconciliation |
| Fulfillment | Only paid or approved offline-payment orders enter picking | Requeue failed notifications; do not duplicate shipment |
| Cancellation/return | Current fulfillment state and policy determine eligibility | Record reversal and refund independently |
| Review | Only approved submissions appear publicly | Moderators can reject or restore with history |

The application used server-side validation, CSRF protection, parameterized database access, password hashing, secure cookies, HTTPS, and admin authorization. Payment details stayed with the processor. Customer and address access was record-scoped; order status changes needed staff permissions and history. Claims of regulatory compliance in the raw record are intentionally not repeated.

Catalog and search projections were cacheable, while price and stock changes invalidated affected keys. Product and order lists were paginated; images were resized and lazy-loaded; cart access used the session with persistence for signed-in users. Composite indexes supported category/brand filters, SKU stock lookup, customer history, and fulfillment queues.

Failure testing covered two buyers competing for the last unit, expired holds, repeated checkout submission, delayed callbacks, coupon races, partial fulfillment, address validation, notification outage, cancellation after picking, refund failure, and cache staleness. Logs and dashboards needed reservation expiry, payment mismatch, negative-stock attempts, stuck fulfillment, return age, mail failure, and slow catalog queries.

A packaged commerce engine would provide broader ecosystem support; the custom implementation gave direct control at the cost of maintaining payments, tax, shipping, and security behavior. Search specialization and event-driven inventory would be future options if catalog or concurrency needs grew. The implemented outcome was a complete, traceable purchase-to-return capability without publishing unsupported traffic or revenue claims.

Continue through the [architecture catalog](/architectures/), [transaction state machines](/insights/articles/transaction-state-machines/), [services](/services/), or [contact](/contact/).
