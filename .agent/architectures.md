# Architecture Case Study & Insight Publication Pipeline

This file defines the mandatory workflow for creating, refining, validating, and publishing architecture case studies and their supporting insights in this portfolio.

It applies to:

- new projects selected from `portfolio_projects_raw/`;
- existing case studies that need correction or expansion;
- architecture catalog records;
- supporting local insights;
- project-specific visuals, simulations, diagrams, and assets.

The objective is not to produce generic portfolio copy. Every published page must be an accurate, useful, NDA-safe representation of documented engineering work.

## 1. Non-negotiable principles

1. **Evidence before narrative.** Read the complete private source document before writing public content.
2. **No invented claims.** Never fabricate modules, technologies, integrations, scale, results, roles, metrics, or business impact.
3. **Facts and recommendations must be separated.** Clearly distinguish what the project implemented from current best-practice improvements or future options.
4. **Privacy by default.** Product, company, client, employee, user, domain, endpoint, credential, dataset, financial, and infrastructure identities remain private unless explicitly approved.
5. **One project, one visual identity.** Do not reuse another project's page structure, visual metaphor, color system, diagram, dashboard, or simulation with only cosmetic changes.
6. **Useful to mixed audiences.** A non-technical visitor must understand the problem and value; a technical visitor must find architecture, implementation, controls, trade-offs, and failure behavior.
7. **Local first.** Build and validate locally. Do not commit, push, or deploy unless explicitly requested.

## 2. Source selection and duplicate check

Before selecting a project:

1. Read `portfolio_projects_raw/00_PUBLICATION_LOG.md`.
2. Read `content/architectures/architectures.json`.
3. Confirm the source project has not already been published under another anonymized title.
4. Check for overlap with an existing case study. Do not split one implementation into misleading duplicate projects.
5. Prefer projects with enough verified material to explain:
   - the original problem;
   - implemented modules and workflows;
   - technology stack;
   - roles and access boundaries;
   - integrations;
   - engineering decisions;
   - challenges, fixes, and alternatives.
6. Record the exact private source filename in the local publication log.

## 3. Full source audit

Read the entire private document—not only its executive summary.

Extract a private working inventory containing:

- documented project period and hours;
- project category and industry;
- verified frameworks, languages, databases, queues, caches, search, storage, cloud, frontend, mobile, and AI/ML technologies;
- modules and feature families;
- user types, roles, permissions, approval boundaries, and tenant boundaries;
- entities, data domains, and important relationships;
- external APIs, payment providers, communication services, identity providers, hardware, and third parties;
- lifecycle states, workflows, rules, gates, schedules, and background jobs;
- security, privacy, audit, compliance, retention, and fraud controls;
- performance strategies, indexing, caching, batching, pagination, asynchronous work, and materialization;
- documented challenges and implemented solutions;
- alternatives, limitations, future direction, and unresolved risks.

### Claim classification

Classify every potential public claim:

- **Verified implementation:** explicitly documented or confirmed in code.
- **Documented design:** described as architecture but not independently measured.
- **Measured result:** supported by reproducible evidence or a verified report.
- **Raw-source claim:** stated in private documentation but not independently verified.
- **Proposed direction:** future, planned, or recommended.

Only the first three may be presented as completed facts. Raw-source claims must be omitted or carefully qualified. Proposed directions must never be written in the past tense.

### Claims excluded by default

Unless independently verified and approved, exclude:

- revenue, GMV, cost savings, customer counts, user counts, transaction volumes, conversion rates, retention, adoption, uptime, latency, throughput, accuracy, detection rates, and market share;
- named companies, clients, products, schools, institutions, repositories, domains, geographic routes, phone numbers, private datasets, screenshots, and credentials;
- estimates presented as outcomes;
- claims of regulatory compliance based only on feature presence.

## 4. NDA and anonymization review

Create an anonymized public identity based on the engineering problem, not the private product name.

Each case study must include this exact prefix:

> **Confidentiality notice:**

The notice must explain which identities and records were removed or generalized.

Before publication:

1. Search the public content for the private project, company, client, and domain names.
2. Add distinctive private identities to `scripts/privacy_check.py` when appropriate.
3. Replace real people, organizations, transactions, conversations, routes, balances, prices, and IDs with clearly synthetic examples.
4. Do not reproduce proprietary screenshots, code, prompts, schemas, or diagrams.
5. Do not expose private source filenames in public content or catalog JSON.
6. Keep `portfolio_projects_raw/` and `00_PUBLICATION_LOG.md` local and ignored by Git.

## 5. Public project identity and folder structure

Choose:

- an anonymized, outcome-oriented public title;
- a short, stable, lowercase kebab-case `project_id`;
- the best-fit architecture category;
- a documented `project_period`;
- an SEO title that remains concise after the site name is appended;
- a description approximately 120–160 characters long;
- technologies, capabilities, industries, and search-intent tags grounded in the source.

Store the project as a Hugo leaf bundle:

```text
content/architectures/<category>/<project-id>/
├── index.md
├── assets/          # project-specific images or downloadable media, when needed
├── data/            # public, anonymized structured data, when needed
├── code/            # synthetic or generalized code examples, when needed
└── docs/            # public supporting artifacts, when needed
```

All assets belonging exclusively to the project must remain inside its bundle so moving the project folder moves the complete case study.

## 6. Mandatory case-study content

Do not force every project into the same heading sequence. The story structure must follow the actual system. However, every case study must answer the following questions somewhere on the page.

### Context

- What kind of system was built?
- Who used it?
- What operational or business problem existed?
- What constraints shaped the solution?

### Scope

- Which modules and major features were implemented?
- What was explicitly outside the project boundary?
- What was the documented period and delivery scope?

### Architecture

- What were the main components?
- Which component owned each important state or decision?
- How did data and commands flow?
- Which work was synchronous, asynchronous, scheduled, cached, or materialized?

### Stack and integrations

- Frameworks, languages, databases, cache, queues, search, storage, cloud, frontend, mobile, AI/ML, analytics, and observability.
- Third-party APIs and why they were used.
- Provider boundaries, callbacks, signatures, retries, idempotency, and reconciliation where relevant.

### Roles and access

- User types and their responsibilities.
- Role, tenant, record, field, approval, and segregation-of-duties boundaries.
- Administrative access and auditability.

### Engineering depth

- Important entities and data domains.
- Lifecycle states and transition gates.
- Security and privacy controls.
- Failure modes and recovery behavior.
- Performance and scaling decisions.
- Challenges encountered and the fixes introduced.
- Alternative approaches and their trade-offs.
- Known limitations and realistic future evolution.

### Outcome

Describe the capability created and the operational improvement without inventing numerical impact.

## 7. Visual design pipeline

### Visual direction brief

Before coding, define for the project:

- its central visual metaphor;
- color palette;
- shape language;
- information hierarchy;
- animation behavior;
- interaction model;
- mobile fallback;
- reduced-motion behavior.

The visual metaphor must come from the domain. Examples:

- ledger or approval matrix for controlled finance;
- timeline for booking state;
- topology for multi-vendor commerce;
- signal stream for market or IoT data;
- device trust boundary for mobile banking;
- editorial production desk for publishing;
- station board for physical operations;
- model/evidence loop for adaptive AI.

### Required visual coverage

Use several of the following where they materially improve understanding:

- system architecture diagram;
- module map;
- data or event flow;
- lifecycle/state machine;
- role and access matrix;
- integration map;
- interactive interface simulation;
- timeline;
- graph or analytical view;
- code/configuration example;
- challenge/solution/trade-off cards;
- performance or reliability model.

### Visual rules

1. Prefer original HTML, CSS, SVG, Canvas, and lightweight JavaScript.
2. Avoid large UI libraries, icon frameworks, external fonts, stock imagery, and unnecessary dependencies.
3. Use inline SVG or locally stored, optimized assets with accessible labels.
4. External images require a clear license, attribution when required, and a local optimized copy. Never hotlink.
5. Animations should run meaningfully without requiring hover, but must respect `prefers-reduced-motion`.
6. Interactive controls must work, be keyboard accessible, and expose understandable labels.
7. Mobile layout must remain legible without horizontal overflow.
8. Decorative simulations must use synthetic data.
9. Do not repeat an existing project shortcode merely by changing colors and labels.

## 8. Supporting insight decision

Create or link a supporting insight only when it teaches a reusable concept beyond the project narrative.

Good insight candidates include:

- event-time processing;
- idempotency and reconciliation;
- marketplace money movement;
- tenancy and authorization;
- evaluation and AI governance;
- publishing content pipelines;
- mobile synchronization and secure storage;
- attribution models;
- database performance;
- workflow and rules-engine design.

Do not create an article merely to repeat the case study.

## 9. Insight publication standard

An insight must:

1. State the technical problem and why it matters.
2. Explain the core model or concept precisely.
3. Include at least one useful diagram, schema, algorithm, decision table, configuration example, or code example.
4. Cover failure modes, trade-offs, and alternatives.
5. Include a practical checklist, evaluation method, or implementation path.
6. Separate historical project practice from current recommendations.
7. Use current primary sources for unstable standards, security guidance, APIs, laws, and modern practices.
8. Link only to authoritative specifications, official documentation, standards bodies, or original research for technical claims.
9. Use a visual style distinct from the linked case study and other recent insights.
10. Provide original analysis rather than paraphrasing documentation.

### Citation rules

- Cite claims close to the relevant paragraph.
- Prefer W3C, IETF/RFC, NIST, OWASP, official framework/provider documentation, standards organizations, and original papers.
- Do not cite search-result pages.
- Avoid long quotations.
- Recheck current standards and provider behavior before publication.

## 10. Catalog registration

Add one record to `content/architectures/architectures.json` containing:

- `id`;
- public `title`;
- internal publication `date`;
- `category`;
- concise `summary`;
- `status`;
- `featured`;
- `technologies`;
- `capabilities`;
- `industries`;
- `detail_url`;
- `related_insights`.

Add the documented display range to `project_periods`. Cards must show the project period—not the portfolio publication date.

For a new local insight, add one record to `content/insights/insights.json` containing title, date, tags, source, featured/home flags, category, summary, and canonical read-more URL.

After registration, verify:

- category appears on cards;
- project period appears on cards;
- search includes title, summary, stack, capabilities, and industries;
- category and technology filters work;
- featured-first, newest-project, and title sorting work;
- load-more and pagination behavior remain correct;
- related insight links resolve.

## 11. SEO and structured-data requirements

Every case study and local insight must have:

- unique title and concise SEO title;
- unique meta description;
- canonical URL under `https://sajidbashir24h.github.io/`;
- useful tags and terminology matching real search intent;
- correct category and breadcrumb hierarchy;
- `TechArticle` or appropriate structured data;
- valid publication/modified metadata;
- descriptive headings in a logical hierarchy;
- internal links to architecture catalog, related insights, services, and contact where relevant;
- descriptive link labels;
- image/SVG alternative text where content-bearing;
- no duplicated, thin, placeholder, or task-explanation copy.

Do not keyword-stuff. Technical accuracy and information value are the primary SEO strategy.

## 12. Accessibility and usability requirements

- Semantic HTML and correctly ordered headings.
- Keyboard-operable controls.
- Visible focus states.
- Sufficient contrast in every project-specific palette.
- Controls must not rely only on color or hover.
- Tables must remain usable on narrow screens.
- Motion must respect reduced-motion preferences.
- Diagrams must include accessible names or accompanying text explanations.
- Touch targets must be appropriately sized.
- Synthetic interfaces must not mislead users into thinking they perform real financial, medical, safety, or destructive operations.

## 13. Performance requirements

- Prefer static HTML and CSS over heavy client rendering.
- Reuse lightweight primitives only when visual identity is not compromised.
- Avoid new runtime dependencies unless essential.
- Optimize and locally store images.
- Lazy-load non-critical media.
- Keep animations compositor-friendly.
- Avoid continuous expensive JavaScript loops.
- Preserve the architecture/insight catalog's progressive loading behavior.
- Check generated page size and global CSS size after every batch.

## 14. Mandatory validation pipeline

Run from the repository root:

```powershell
node --check assets\js\site.js
python -m json.tool content\architectures\architectures.json > $null
python -m json.tool content\insights\insights.json > $null
$env:HUGO_CACHEDIR=(Join-Path (Resolve-Path .).Path '.hugo_cache')
.\.tools\hugo\hugo.exe --gc --minify --cleanDestinationDir
python scripts\privacy_check.py
python scripts\site_audit.py
git -c safe.directory=D:/installations/laragon/www/sajidbashir24h.github.io diff --check
```

Also verify programmatically or manually:

- the project page exists in `public/`;
- canonical and JSON-LD metadata render;
- the project-specific visual is present;
- no private source identity appears;
- project period and category render on cards;
- all related insight and internal links resolve;
- desktop and mobile layout do not overflow;
- reduced-motion behavior works;
- visual controls behave correctly;
- each new project has a distinct visual-scene identifier;
- source-specific modules, stack, integrations, roles, and gates appear in the public page.

Any failed validation blocks completion.

## 15. Publication log

Update `portfolio_projects_raw/00_PUBLICATION_LOG.md` after local validation with:

- publication date;
- exact private source filename;
- anonymized public title;
- category;
- public path;
- related insight;
- NDA review summary.

The log is local-only and must never be published.

## 16. Completion report

When handing the work back, report:

- projects created or refined;
- private sources used, only in the private/local handoff context;
- distinct visual systems added;
- supporting insights added or linked;
- important claims excluded or qualified;
- catalog and publication-log updates;
- validation results;
- confirmation that no commit or push occurred unless requested.

Do not describe a project as complete merely because Hugo builds. Completion requires factual depth, privacy review, distinct design, working discovery metadata, resolved links, and passed validation.
