---
title: "ForgeMD: Serverless AI Document Generation and PDF Automation on AWS"
project_id: "forgemd-ai-document-pipeline"
seo_title: "ForgeMD AI Document Automation"
date: 2026-07-07
description: "A flagship AWS architecture case study for ForgeMD: ChatGPT response capture, provenance, structured editing, deterministic pagination, Bedrock-assisted page breaks, and private PDF export."
categories: ["Intelligent Infrastructure"]
category_slug: "intelligent-infrastructure"
technologies: ["TypeScript", "React", "Vite", "WXT", "Hono", "Effect", "AWS CDK", "CloudFront", "S3", "API Gateway", "Lambda", "DynamoDB", "Amazon Bedrock", "WorkOS", "Playwright"]
industries: ["Cloud Computing", "Document Automation", "Artificial Intelligence", "Education"]
capabilities: ["Serverless Architecture", "Document Automation", "AI-Assisted Pagination", "PDF Export", "Identity and Access", "Single-Table Design"]
tags: ["ForgeMD", "AWS serverless architecture", "Amazon Bedrock", "document automation", "PDF export", "DynamoDB single-table design", "AI safety boundary"]
featured: true
focus: "Traceable AI document workflow on AWS"
evidence: "Published LinkedIn article and local technical case study; source repository intentionally not linked"
canonical_path: "/architectures/intelligent-infrastructure/forgemd-ai-document-pipeline/"
linkedin_article_url: "https://www.linkedin.com/pulse/forgemd-from-ai-conversations-structured-paginated-documents-bashir-g89gf/"
---

> **Confidentiality notice:** ForgeMD is presented as a public, non-anonymous academic cloud project. The architecture, implementation decisions, and public article are described openly, but the source repository, private deployment identifiers, credentials, raw screenshots with sensitive information, and operational configuration are not linked or exposed.

## Executive summary

ForgeMD is a premium master project that turns useful AI conversation output into owned, editable, paginated, and exportable documents.

A browser extension captures selected ChatGPT assistant responses as normalized Markdown with provenance. A React web application lets users organize those clips into structured documents. A deterministic pagination engine previews the document in the browser. Amazon Bedrock can optionally suggest editorial page breaks, but deterministic validation and user approval remain authoritative. A dedicated AWS Lambda worker renders saved documents to private PDFs through Playwright and headless Chromium.

This is not just an AI wrapper. ForgeMD combines product modeling, browser extension capture, runtime-validated TypeScript contracts, user-scoped storage, WorkOS authentication, serverless AWS deployment, bounded AI assistance, deterministic layout, and private document export into one coherent cloud system.

![ForgeMD AI document studio hero visual](media/forgemd-ai-document-pipeline-hero.webp)

{{< forgemd-master-showcase >}}

{{< project-proof-gallery pattern="media/architecture-slide-*" label="ForgeMD technical architecture gallery" captions="AWS deployment flow with CloudFront, API Gateway, Lambda, DynamoDB, S3, Bedrock, WorkOS, and the PDF export worker|Generated serverless deployment diagram for the ForgeMD web app, API, storage, Bedrock, and export worker|Bedrock-assisted pagination safety boundary: model proposes, deterministic code validates, user approves|Generated private PDF export lifecycle from saved document snapshot to authenticated download" >}}

## The product problem

AI assistants can produce useful explanations, summaries, tables, code, and notes. The reuse workflow is still clumsy: users copy fragments, lose source context, edit without provenance, and manually adjust page layout when preparing a polished document.

ForgeMD solves that workflow by separating six concerns:

1. capture useful assistant output without page chrome;
2. preserve provenance where it can be recovered safely;
3. store source clips separately from editable document content;
4. paginate from structured document items, not screenshots;
5. let AI suggest page structure without giving it final authority;
6. export PDFs from saved document state, not transient browser edits.

## User-facing workflow

```text
ChatGPT response
  -> capture selected assistant message
  -> normalize HTML into Markdown
  -> save user-owned clip with provenance
  -> import clip or selected blocks into a document
  -> edit ordered document items
  -> preview deterministic pagination
  -> optionally request Bedrock page-break suggestions
  -> review and accept/reject suggestions
  -> save document snapshot
  -> export private PDF
```

Capturing the same response twice creates two records intentionally. The capture action is treated as an event, not an implicit update.

## Domain model

The shared domain model is implemented with Effect Schema and consumed by the extension, web client, and API.

| Domain object | Role in the system |
|---|---|
| Clip | Immutable captured assistant response stored as normalized Markdown plus provenance |
| Provenance | Source platform, conversation URL/title, model label, response position, source message ID, and capture time when available |
| Document | User-owned draft containing title, status, page settings, and ordered items |
| Content item | Document-local semantic block, such as heading, paragraph, list, table, quote, or code |
| Page-break item | Explicit structural item that forces a new page |
| Export | One PDF render attempt with requested, running, succeeded, or failed state |

The key modeling rule is that importing a clip creates document-local content. Editing the document does not mutate the original clip. That keeps provenance trustworthy while allowing normal drafting.

## Implementation modules

ForgeMD is a pnpm TypeScript monorepo organized by responsibility:

| Module | Responsibility |
|---|---|
| Browser extension | WXT-based ChatGPT DOM capture and WorkOS PKCE authentication |
| Web application | React 19 and Vite UI for clips, documents, editing, pagination, and PDF render route |
| API service | Hono routes, Effect workflows, authentication, and local/AWS adapters |
| Export service | Playwright and headless Chromium PDF rendering |
| Contracts package | runtime-validated request/response schemas and error envelopes |
| Document model package | IDs, records, document items, content blocks, provenance, and page specs |
| Markdown package | parsing and normalization with unified, remark-parse, and remark-gfm |
| Pagination package | framework-independent pagination engine with browser and React adapters |
| Infrastructure package | AWS resources defined with CDK |

The backend uses Effect for schemas, typed errors, ports, workflows, configuration, and dependency layers. Product workflows can run against local JSON/file adapters or AWS adapters without changing core behavior.

## AWS deployment architecture

CloudFront is the public entry point. Static Vite assets are served from a private S3 origin. Requests under `/api/` are forwarded to API Gateway and then to the Hono API Lambda. A CloudFront Function removes the `/api` prefix before requests reach Hono, so browser traffic remains same-origin while API Gateway stays in the service boundary.

The deployed stack includes:

- Amazon CloudFront for HTTPS entry, static delivery, SPA route rewriting, and API forwarding;
- Amazon S3 for private static web assets and private generated PDFs;
- Amazon API Gateway as the HTTP API boundary;
- AWS Lambda for API orchestration and a separate Chromium PDF worker;
- Amazon DynamoDB for clips, documents, and export records;
- Amazon Bedrock for agent-backed pagination suggestions;
- AWS Secrets Manager for WorkOS secret material;
- AWS IAM scoped around the API, data stores, export worker, Bedrock alias, and secrets.

## User-scoped DynamoDB design

DynamoDB uses a single-table pattern aligned with the main access paths:

```text
pk = USER#{userId}
sk = CLIP#{clipId}
sk = DOCUMENT#{documentId}
sk = EXPORT#{exportId}
```

Known-record operations use direct composite keys. List operations query the authenticated user's partition. Ordinary traffic does not require table scans or a global secondary index. A cross-user record ID returns "not found" rather than confirming another user's record exists.

This is where product modeling and cloud design reinforce each other: user ownership is part of the storage key, not just a controller-level check.

## Deterministic pagination

The document builder converts ordered document items into pagination flow units. The pagination package measures rendered content in the browser and places units into pages according to the selected page specification:

- A4, Letter, or custom format;
- page width and height;
- top, right, bottom, and left margins;
- portrait or landscape orientation.

Explicit page-break items reset the cursor. Otherwise, the deterministic engine fills available page space and moves content when it no longer fits. Ordinary pagination does not require AI.

The preview is a layout engine, not a screenshot. It operates on the same structured document items that are saved and later supplied to PDF export.

## AI pagination safety boundary

ForgeMD uses Amazon Bedrock only when the user asks for page-break suggestions. The deployed design uses a Bedrock Agent backed by Qwen 3 235B through the documented model identifier `qwen.qwen3-235b-a22b-2507-v1:0`. Architecturally, the API invokes a Bedrock Agent alias; it does not call the foundation model directly.

The API sends a compact planning request containing block IDs, text summaries, measured or fallback heights, page dimensions, and strict rules. The expected response is JSON page structure, not modified document content and not a PDF.

Model output is treated as untrusted input. The API validates that:

- page numbers are positive and sequential;
- pages are not empty;
- every referenced block ID exists;
- no block appears more than once;
- no source block is missing;
- estimated page height does not exceed usable height.

Only after validation does the browser show candidate page breaks to the user. Accepted suggestions become ordinary `page_break` document items and are saved only after user confirmation.

The boundary is deliberately conservative:

```text
model proposes -> deterministic code validates -> user authorizes
```

## PDF export lifecycle

PDF export always begins from saved document state. Unsaved browser edits are excluded so the exported file is reproducible from persisted data.

The API creates an export record in `requested` state, advances it to `running`, and invokes a dedicated PDF Lambda with an immutable snapshot containing title, filename, ordered items, and page specification. The worker packages Playwright Core with `@sparticuz/chromium`, opens ForgeMD's `/export/pdf` route, injects the snapshot, waits for page and font readiness, and asks Chromium to generate PDF bytes.

The worker returns Base64-encoded bytes to the API Lambda. The API stores decoded PDF bytes in a private S3 bucket under a user-scoped key and marks the export as succeeded. A timeout or render failure marks it as failed with a stable failure code and message.

The object bucket remains private. Download happens through an authenticated API route that verifies ownership before returning bytes.

## Security controls

Security is implemented across identity, transport, storage, and IAM:

- WorkOS AuthKit sealed browser sessions for the web app;
- WorkOS PKCE bearer-token flow for the extension;
- HttpOnly, Secure, SameSite=Lax session cookies;
- CSRF protection for state-changing browser-cookie requests;
- user-scoped DynamoDB keys for clips, documents, and exports;
- user/export-scoped PDF object keys;
- private S3 buckets with public access blocked and server-side encryption;
- Secrets Manager for WorkOS secrets;
- IAM permissions scoped to required data, worker, Bedrock alias, and secret access.

These are implemented controls, not a claim of complete production hardening. The project notes identify custom domain, AWS WAF, object lifecycle, async export queues, and deployed observability as future hardening steps.

## Cost-aware cloud shape

The architecture favors managed, usage-based services. Lambda charges for execution rather than idle servers. DynamoDB uses on-demand capacity. S3 stores static assets and generated PDFs. CloudFront consolidates web and API traffic. Bedrock is invoked only for optional pagination suggestions. The large Chromium runtime is isolated so ordinary API calls do not carry PDF-rendering weight.

![Observed AWS cost and usage snapshot for ForgeMD development](media/forgemd-aws-development-cost-snapshot.webp)

Observed billing from the project period is treated as a snapshot, not a general cost guarantee. Cost depends on region, request volume, document size, model usage, logs, data transfer, and retained resources.

## Reliability and verification

ForgeMD uses several practices that make the system easier to reason about:

- Effect Schema validates requests and responses at runtime boundaries.
- Workflows depend on ports, not concrete AWS SDK calls.
- Local adapters and AWS adapters implement the same product contracts.
- Stable error envelopes map validation, authentication, not-found, repository, export-runtime, timeout, and internal failures.
- Request IDs support correlation.
- AI output is bounded, parsed, validated, optionally repaired, and reviewed.
- Tests cover schemas, Markdown parsing, pagination, browser components, authentication policies, DynamoDB/S3 adapters, Bedrock validation, Lambda export protocol, Playwright rendering, and CDK resources.

## Limits and future direction

The current implementation has clear next steps:

- make PDF export asynchronous for larger documents and retryable bursts;
- add lifecycle rules for generated PDF objects;
- add deployed metrics, alarms, dashboards, and smoke tests;
- harden the public edge with custom domain, ACM, and possibly AWS WAF;
- explicitly verify source-order preservation in AI page plans;
- evaluate Base64 transport limits for larger exports.

Those are future improvements, not delivered claims.

## Outcome

ForgeMD demonstrates how to place AI inside a disciplined software boundary. The model does not own the document. The application owns identity, provenance, content structure, measurement, validation, persistence, and export. Bedrock contributes one bounded capability: proposing page structure that software checks and the user may accept.

That is why this project belongs in the architecture portfolio: it connects product modeling, browser extension capture, typed contracts, AWS serverless infrastructure, authentication, private storage, deterministic pagination, bounded AI assistance, and PDF generation into one coherent master project.

For supporting concepts and references, see the related insight: [Designing AI-assisted document workflows without giving AI final authority](/insights/articles/forgemd-ai-documents-aws/).
