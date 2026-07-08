---
title: "Reproducible Smartphone Human Activity Recognition with Sensor-Based Machine Learning"
project_id: "smartphone-har-provenance-ml-pipeline"
seo_title: "Smartphone HAR Machine Learning"
date: 2026-07-08
description: "A reproducible ML workflow classifying smartphone sensor activity with Random Forest, CRISP-DM, subject-aware validation, and semantic provenance."
categories: ["Decision Intelligence"]
category_slug: "decision-intelligence"
technologies: ["Python", "Jupyter", "Pandas", "NumPy", "Scikit-learn", "Matplotlib", "Seaborn", "Random Forest", "PROV-O", "MLSO", "SPARQL", "Starvers", "LaTeX"]
industries: ["Machine Learning", "Data Science", "Wearable Technology", "Health Analytics", "Education"]
capabilities: ["Human Activity Recognition", "Reproducible ML", "Data Provenance", "Model Evaluation", "Bias Assessment", "Knowledge Graphs"]
tags: ["human activity recognition", "smartphone sensor data", "data provenance", "PROV-O", "Random Forest", "scikit-learn", "CRISP-DM", "wearable AI"]
featured: true
focus: "Auditable smartphone activity classification"
evidence: "Public GitHub repository, executed notebook outputs, report, figures, and metrics artifacts"
canonical_path: "/architectures/decision-intelligence/smartphone-har-provenance-ml-pipeline/"
github_url: "https://github.com/TuWienProjects/BI_2025_Assignment_3_Group_020"
---

> **Confidentiality notice:** This is a public academic machine learning project. The open repository and project-level technical results are referenced directly, while student IDs, email addresses, local file paths, private execution details, and non-public course submission records are excluded from this portfolio page.

{{< har-executive-dashboard >}}

## Executive summary

Decoding Human Motion is an end-to-end machine learning workflow for Human Activity Recognition using smartphone accelerometer and gyroscope data.

The system classifies six physical activities from the UCI Human Activity Recognition with Smartphones dataset: laying, sitting, standing, walking, walking upstairs, and walking downstairs. The final Random Forest model achieved 92.53 percent accuracy on a held-out test set of 2,947 samples, with macro precision of 92.71 percent, macro recall of 92.16 percent, and macro F1 of 92.31 percent.

The most important engineering choice was not only the classifier. The workflow was designed around reproducibility. Data loading, preparation, validation splitting, hyperparameter choices, training runs, evaluation metrics, figures, and report artifacts were logged as provenance evidence using semantic graph concepts from PROV-O and MLSO.

{{< har-implementation-atlas >}}

{{< har-provenance-lab >}}

{{< project-proof-gallery pattern="media/har-slide-*" label="Smartphone HAR experiment evidence gallery" captions="Activity distribution used to inspect class balance across the six target activities|Feature-correlation analysis showing strong redundancy across engineered smartphone sensor features|Random Forest max-depth tuning used to select the model complexity setting|Held-out test confusion matrix showing where activity classes are correctly identified or confused|Per-class precision, recall, and F1 metrics for the final model|Subject-level bias check showing variation in model behavior across held-out participants" >}}

## The problem

Modern smartphones contain motion sensors powerful enough to infer what a person is doing. That capability can support health monitoring, fitness tracking, elderly-care assistance, fall-risk exploration, and context-aware mobile experiences.

The project challenge was to build a reliable classifier from smartphone sensor features while keeping the complete data science process inspectable. In practice, the goal was twofold:

1. classify activity from sensor-derived features with performance above the 85 percent success threshold;
2. preserve enough provenance that another reviewer could understand how the final numbers were produced.

This makes the project a data science system, not just a notebook experiment.

## Dataset and signal model

The dataset contains 10,299 observations collected from 30 volunteers wearing a Samsung Galaxy S II smartphone on the waist while performing daily activities. The phone captured accelerometer and gyroscope signals at 50 Hz, and the published dataset provides 561 engineered features.

The provided split contains:

| Partition | Samples | Share |
| --- | ---: | ---: |
| Training set | 7,352 | 71.4 percent |
| Test set | 2,947 | 28.6 percent |
| Total | 10,299 | 100 percent |

Feature families included time-domain measurements, frequency-domain features, body acceleration, gravity acceleration, jerk signals, gyroscope measures, magnitude features, entropy, energy, IQR, and statistical summaries. The features were already normalized to approximately the -1 to 1 range, so additional scaling was not required for the Random Forest model.

## CRISP-DM workflow

The implementation followed CRISP-DM as the organizing frame:

| Phase | Implemented work |
| --- | --- |
| Business understanding | Defined activity-recognition scenarios, success criteria, and AI risk considerations. |
| Data understanding | Audited activity balance, subject distribution, feature variance, correlations, skewness, outliers, missing values, and duplicates. |
| Data preparation | Encoded labels and used subject-aware splitting to reduce leakage risk. |
| Modeling | Compared algorithm families and selected Random Forest for high-dimensional correlated sensor features. |
| Evaluation | Measured held-out accuracy, macro metrics, confusion matrix, baselines, success criteria, and subject-level variation. |
| Deployment reflection | Proposed monitoring, retraining triggers, consent, privacy, and human-review boundaries for real-world use. |

The workflow intentionally avoided aggressive transformations such as PCA or class rebalancing. The dataset was already curated, complete, and normalized; preserving interpretability was more useful than compressing the feature space prematurely.

## Data quality and exploration

The data quality audit found:

- no missing values;
- no duplicate records;
- all sensor features numerical;
- all normalized features within the expected range;
- moderate class imbalance with an approximately 1.43 to 1 ratio between most and least frequent classes;
- 37 low-variance columns below the selected variance threshold;
- 23,058 feature pairs with absolute correlation above 0.8.

That correlation count shaped the modeling decision. Many engineered HAR features describe related motion windows, magnitudes, and frequency components. A model that assumes feature independence would be a poor fit.

## Modeling decisions

Random Forest was selected as the primary classifier because it handles high-dimensional feature spaces, does not require additional scaling, can tolerate correlated predictors through feature subsampling, and provides interpretable feature-importance behavior.

The project considered other algorithm families:

| Alternative | Why it was not selected as the primary model |
| --- | --- |
| Naive Bayes | Independence assumptions conflict with the strong feature-correlation structure. |
| KNN | Distance-based behavior is less attractive in a 561-feature space with correlated dimensions. |
| SVM | Requires more kernel and regularization choices for a transparent baseline. |
| Neural network | More tuning complexity than needed for the assignment scope and reproducibility objective. |
| Gradient boosting | Strong candidate, but more hyperparameters than Random Forest for the first controlled workflow. |

The final model used deterministic execution with `random_state=42`. Hyperparameter tuning focused on `max_depth`, with candidate depths from 5 to 30. The selected depth was 10, balancing validation performance and generalization.

## Split strategy and leakage control

Human Activity Recognition data contains repeated windows from the same subjects. If windows from one person appear in both training and validation, validation performance can become too optimistic.

To reduce this leakage risk, the notebook used subject-aware validation with `StratifiedGroupKFold`. The grouping key was the subject identifier, while stratification preserved class balance where possible.

The original held-out test set remained untouched until final evaluation.

## Evaluation results

The final model was evaluated on 2,947 held-out test samples.

{{< har-evaluation-scoreboard >}}

| Metric | Value |
| --- | ---: |
| Accuracy | 0.9253 |
| Macro precision | 0.9271 |
| Macro recall | 0.9216 |
| Macro F1 | 0.9231 |
| Micro F1 | 0.9253 |

Per-class analysis showed very strong performance on laying and generally strong performance across walking, sitting, standing, and walking upstairs. The weakest recall was walking downstairs at 0.8381, which became an explicit monitoring and improvement target.

Baseline comparison confirmed the model was meaningfully better than simple alternatives:

| Baseline / model | Accuracy |
| --- | ---: |
| Majority class baseline | 0.1822 |
| Uniform random baseline | 0.1667 |
| Final Random Forest | 0.9253 |

## Bias and robustness check

The project checked performance by subject group on the held-out test data. The lowest subject-level accuracy was approximately 0.8537, while the highest was approximately 0.9948.

That gap matters. Even when the overall model is strong, wearable and mobile activity-recognition systems can behave differently across individuals because movement style, body mechanics, placement, and sensor conditions vary.

The project therefore recommended monitoring:

- weekly overall accuracy and macro recall;
- per-group accuracy below 0.85;
- accuracy gap above 0.10;
- class-distribution drift;
- retraining if overall accuracy drops below 0.90 for two consecutive windows;
- latency if deployed in a mobile context.

## Provenance architecture

The provenance layer was designed to answer a practical reviewer question:

```text
Which data, code, split, parameters, and execution produced this model result?
```

The notebook used provenance helper functions to record activities and entities into a semantic graph. The graph linked:

- CRISP-DM phases;
- dataset entities;
- train and test partitions;
- preparation decisions;
- model-training activities;
- hyperparameter settings;
- generated figures;
- evaluation metrics;
- report artifacts;
- executor and writer roles.

Conceptually, the graph followed PROV-O relationships such as `prov:Activity`, `prov:Entity`, `prov:used`, `prov:wasGeneratedBy`, and `prov:wasAssociatedWith`. MLSO-style vocabulary was used to describe machine learning runs, datasets, parameters, and evaluation results.

This made the workflow inspectable beyond notebook cells. A metric was not just a number; it was an artifact generated by a model run that used a defined split, parameters, code, and dataset.

## Implementation modules

The repository organized the project into a reproducible experiment package:

| Module | Responsibility |
| --- | --- |
| Notebook | Runs the CRISP-DM workflow from data loading through evaluation and report artifacts. |
| Data folder | Stores public HAR train and test CSVs used by the experiment. |
| Output metrics | Stores CSV exports for evaluation metrics, confusion matrix, comparisons, success checks, and bias checks. |
| Output figures | Stores generated PNG visualizations for data understanding, tuning, evaluation, and bias review. |
| Report folder | Contains the generated technical report and LaTeX source. |
| Requirements file | Pins the Python dependencies needed to reproduce the workflow. |

The technical stack included Python 3.11, Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn, Jupyter, Starvers, SPARQL-compatible graph logging, and LaTeX reporting.

## Security, privacy, and ethics

The dataset is public and does not include explicit demographic fields. Still, sensor traces can be sensitive because long-term activity patterns may reveal routine, health, behavior, or living-context information.

The report identified practical risks:

- limited generalization from 30 volunteers;
- possible uneven performance across individuals;
- privacy concerns around long-term activity tracking;
- misclassification risk in health or safety scenarios;
- device placement and sensor-quality variation outside the lab setting.

Recommended safeguards include consent, opt-out, segment monitoring, human oversight for sensitive actions, and careful treatment of activity traces as behavioral data rather than harmless telemetry.

## Deployment boundary

The completed project is an experiment and reproducibility package, not a production mobile application.

The report recommends a hybrid deployment pattern for future work: use automatic classification for high-confidence predictions and route borderline or safety-sensitive cases for human review. It also recommends pilot deployment, ongoing monitoring, retraining triggers, and latency checks before any real-world mobile rollout.

## Outcome

The project produced a complete, reproducible, provenance-aware data science workflow for smartphone Human Activity Recognition.

It demonstrated:

- a validated Random Forest model with 92.53 percent held-out test accuracy;
- explainable model-selection logic for correlated sensor features;
- subject-aware validation to reduce leakage risk;
- generated metric, visualization, and report artifacts;
- bias and monitoring checks beyond raw accuracy;
- semantic provenance linking data, decisions, parameters, runs, and results.

The stronger lesson is that trustworthy ML work is not only about the final score. It is about preserving enough evidence that another person can understand, rerun, challenge, and improve the result.

## Public source

The open project repository is available here: [TuWienProjects/BI_2025_Assignment_3_Group_020](https://github.com/TuWienProjects/BI_2025_Assignment_3_Group_020).

For the reusable architecture concept behind this case study, see the related insight: [Provenance-First ML Workflows: Making Model Results Auditable](/insights/articles/provenance-first-ml-workflows/).
