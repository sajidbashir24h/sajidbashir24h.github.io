---
title: "Provenance-First ML Workflows: Making Model Results Auditable"
seo_title: "Auditable ML Provenance"
date: 2026-07-08
lastmod: 2026-07-08
description: "A practical guide to auditable ML workflows where datasets, splits, code, parameters, metrics, figures, and artifacts stay traceable."
content_type: "article"
source: "Local"
tags: ["Data Provenance", "Machine Learning Governance", "PROV-O", "MLSO", "Reproducible ML", "Model Evaluation"]
keywords: ["provenance-first machine learning", "ML reproducibility", "PROV-O machine learning", "MLSO ontology", "auditable model results", "data science governance", "experiment tracking"]
canonical_url: "https://sajidbashir24h.github.io/insights/articles/provenance-first-ml-workflows/"
---

A model score without provenance is only a claim.

In production data science, a metric should be able to answer uncomfortable questions: Which dataset produced it? Which split? Which parameters? Which code version? Which library versions? Which report figure? Which person or process approved the interpretation?

That is the idea behind provenance-first machine learning. Instead of treating documentation as a final report after the model is trained, provenance becomes part of the experiment architecture from the beginning.

{{< ml-provenance-contract >}}

{{< ml-provenance-audit-map >}}

This article generalizes the lesson behind the related [smartphone Human Activity Recognition case study](/architectures/decision-intelligence/smartphone-har-provenance-ml-pipeline/). The project used a public HAR dataset, Scikit-learn modeling, and semantic provenance logging, but the pattern applies to many ML workflows.

## The 30-second version

If a model result matters, make the result traceable before anyone asks for proof.

The reusable pattern is:

| Layer | What it proves |
| --- | --- |
| Dataset lineage | Which version, schema, labels, and data boundaries were used. |
| Split lineage | Whether validation and test results were protected from leakage. |
| Run lineage | Which code, parameters, random seeds, and library versions produced the model. |
| Metric lineage | Which evaluation activity generated each score, chart, and report figure. |
| Review lineage | Which limitations, thresholds, and approval decisions were attached to the result. |

## The core model

A provenance-first workflow records four things as first-class objects:

| Object | Example |
| --- | --- |
| Data entity | Raw dataset, cleaned dataset, train split, validation split, test split |
| Activity | Data loading, feature selection, tuning, training, evaluation, report generation |
| Agent | Notebook executor, human reviewer, library, scheduled pipeline |
| Result entity | Model artifact, metric table, confusion matrix, figure, report |

W3C PROV-O gives this kind of graph a vocabulary: entities, activities, agents, usage, generation, and association. MLSO-style machine learning semantics can then describe datasets, algorithms, runs, hyperparameters, and evaluation results.

The point is not to make the graph beautiful. The point is to make claims traceable.

## Why ordinary experiment notes are not enough

Notebook markdown and README files are useful, but they are easy to drift from reality.

Common failure modes include:

- a metric copied into a report after a later rerun changed the underlying split;
- a chart generated from a stale CSV;
- a model trained with different random seeds than the documented experiment;
- a validation split that accidentally leaks subjects, users, or time windows;
- a result table that cannot be mapped back to the code and data that produced it;
- a deployment artifact whose training context is unknown.

Provenance-first design turns these into graph questions instead of detective work.

## What to log

A practical ML provenance layer should log:

- dataset identifiers and versions;
- schema and target label definitions;
- train, validation, and test split rules;
- grouping keys used to avoid leakage;
- preprocessing choices and skipped transformations;
- algorithm family and model class;
- hyperparameter search space;
- selected parameters;
- random seeds;
- library versions;
- generated metrics;
- generated figures;
- report artifacts;
- known limitations and reviewer decisions.

For high-stakes use cases, also log consent boundaries, evaluation cohorts, human approvals, and monitoring thresholds.

## Split provenance is especially important

Many ML results fail quietly because the split is wrong.

In sensor, healthcare, education, finance, and behavior data, samples are often dependent. Multiple rows can come from the same person, device, account, household, session, machine, or time period.

If related samples leak across train and validation, a model can appear stronger than it really is.

That is why split provenance should record:

```text
split activity
  used dataset version
  used grouping key
  used stratification target
  used random seed
  generated train partition
  generated validation partition
```

In Scikit-learn, `StratifiedGroupKFold` is one practical tool when a workflow needs both class preservation and non-overlapping groups. The exact grouping logic should still be recorded so reviewers can inspect whether it matches the domain.

## Metrics need lineage

A metric such as `accuracy = 0.9253` is only meaningful when attached to lineage:

```text
metric -> generated by evaluation activity
evaluation -> used trained model
trained model -> generated by training activity
training -> used train split + hyperparameters + code version
split -> generated from dataset version + grouping rule
```

Once this chain exists, the team can answer better questions:

- Was this metric computed on validation or held-out test data?
- Was the test set untouched until final evaluation?
- Which hyperparameters generated this result?
- Which class had the weakest recall?
- Which report figure visualized this metric?
- Which model artifact should be compared against the next run?

This is where provenance becomes a practical engineering control, not academic decoration.

## A minimal implementation path

Teams do not need to start with a large platform.

A lightweight path looks like this:

1. Define stable IDs for datasets, splits, runs, metrics, figures, and reports.
2. Write a helper function that records an activity, its inputs, outputs, timestamps, and parameters.
3. Store provenance as JSON-LD, RDF/Turtle, or a simple relational table while the workflow matures.
4. Link every generated metric and figure to the activity that produced it.
5. Add a final "experiment manifest" that lists the run, environment, artifacts, and evaluation status.
6. Promote the manifest into CI or model registry checks when the workflow becomes operational.

The structure matters more than the storage technology at the beginning.

## Trade-offs

Provenance has costs:

- it adds implementation overhead;
- it requires naming discipline;
- it can expose sensitive metadata if published carelessly;
- it may feel heavy for early exploration;
- it can become noisy if every trivial operation is logged without a useful abstraction.

The design goal is not to log everything. The goal is to log the decisions and artifacts needed to reproduce, audit, and challenge the result.

## Practical checklist

Before presenting a machine learning result, verify that you can answer:

- What exact dataset version was used?
- How were train, validation, and test partitions created?
- Could any subject, user, device, or time leakage exist?
- Which preprocessing steps were applied and which were intentionally skipped?
- Which algorithm and hyperparameters produced the selected model?
- What random seeds and library versions were used?
- Which metric file and figure correspond to the final reported score?
- Which classes or groups underperformed?
- What deployment or monitoring limits were recommended?
- Can another person rerun the workflow and reach the same result?

If the answer to those questions is scattered across memory, screenshots, and filenames, the workflow is not yet provenance-first.

## Closing perspective

Machine learning work becomes more trustworthy when the result is not isolated from the process that created it.

The durable principle is simple:

```text
Do not only report the model. Report the chain of evidence that produced the model.
```

Further reading:

- [W3C PROV-O specification](https://www.w3.org/TR/prov-o/) for the provenance vocabulary behind entities, activities, and agents.
- [MLSO ontology documentation](https://dtai-kg.github.io/MLSO/) for machine-learning-specific semantic concepts.
- [Scikit-learn StratifiedGroupKFold documentation](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedGroupKFold.html) for grouped, stratified cross-validation.
- [UCI Human Activity Recognition Using Smartphones dataset](https://archive.ics.uci.edu/dataset/240/human+activity+recognition+using+smartphones) for the public dataset used in the related case study.
