---
title: "Resource-Efficient Deep Learning for Image Captioning with ResNet50-LSTM"
project_id: "resource-efficient-image-captioning-pipeline"
seo_title: "ResNet50-LSTM Image Captioning"
date: 2026-07-08
description: "A PyTorch image captioning project using ResNet50, LSTM decoding, Flickr8k, BLEU evaluation, and GPU-efficient encoder freezing."
categories: ["Decision Intelligence"]
category_slug: "decision-intelligence"
technologies: ["Python", "PyTorch", "Torchvision", "ResNet50", "LSTM", "CNN Encoder", "RNN Decoder", "NLTK", "BLEU", "Jupyter", "LaTeX", "Kaggle GPU"]
industries: ["Artificial Intelligence", "Computer Vision", "Natural Language Processing", "Education", "Deep Learning"]
capabilities: ["Image Captioning", "Multimodal AI", "Resource-Efficient Training", "Model Evaluation", "Hyperparameter Search", "Reproducible Research"]
tags: ["image captioning", "deep learning", "PyTorch", "ResNet50", "LSTM", "Flickr8k", "BLEU score", "GPU optimization", "computer vision NLP"]
featured: true
focus: "Compute-aware vision-language model engineering"
evidence: "Public GitHub repository, README, training guide, source code, report, model configs, and documented experiment results"
canonical_path: "/architectures/decision-intelligence/resource-efficient-image-captioning-pipeline/"
github_url: "https://github.com/raphaelrumberg/project5-image-captioning"
---

> **Confidentiality notice:** This is a public academic deep learning project. The public repository and project-level technical findings are referenced directly, while local filesystem paths, student identifiers, email addresses, private submission metadata, local checkpoints, and non-public execution details are excluded from this portfolio page.

{{< image-captioning-neural-bridge >}}

## Executive summary

Vision Meets Vocabulary is a resource-efficient image captioning model-training study that turns an image into a natural-language sentence.

The project implemented a classic encoder-decoder architecture in PyTorch: a pretrained ResNet50 visual encoder extracts image features, and an LSTM decoder generates captions token by token. The team trained and compared seven configurations across two hardware environments: a constrained 2GB local GPU and a larger Kaggle Tesla P100 environment.

The strongest engineering lesson was resource alignment. Freezing the ResNet50 backbone reduced documented VRAM usage from roughly 800 MB to 300 MB per batch, making local experimentation possible on a consumer-grade 2GB GPU. The selected model used a moderate 384-dimensional, two-layer LSTM decoder and achieved BLEU-1 of 0.1933 with validation loss of 3.2891. A larger 512-dimensional model performed worse, showing clear overfitting on the Flickr8k scale.

{{< image-captioning-experiment-console >}}

## Problem and objective

Image captioning is a multimodal learning problem. A model must understand visual content and express that content as language.

The assignment objective was to build a working captioning model, train it on an image-caption dataset, generate captions for test images, and evaluate the result with captioning metrics such as BLEU. The project also investigated how architectural and training choices behave under hardware limits.

In practical terms, the system needed to answer:

- how image tensors become compact visual features;
- how captions become token sequences;
- how an LSTM learns to predict the next word;
- how memory constraints shape model design;
- how to compare models without relying only on one score.

## Dataset and representation

The project used the Flickr8k dataset, containing 8,091 images and 40,455 human-written captions.

| Split | Images | Captions | Purpose |
| --- | ---: | ---: | --- |
| Training | 6,472 | 32,360 | Build vocabulary and train the model |
| Validation | 809 | 4,045 | Monitor convergence and select checkpoints |
| Test | 810 | 4,050 | Final evaluation |

The vocabulary contained 2,665 tokens, built from the training set only with a frequency threshold of 5. Rare words were mapped to `<UNK>`, and the sequence format used `<PAD>`, `<SOS>`, and `<EOS>` tokens.

Images were resized to 224x224 and normalized with ImageNet statistics before entering ResNet50. Captions were lowercased, tokenized, mapped to vocabulary IDs, padded within each batch, and trained with padding tokens ignored in the loss function.

## Architecture

The implementation followed the foundational "Show and Tell" style encoder-decoder pattern.

| Component | Implemented responsibility |
| --- | --- |
| ResNet50 encoder | Load pretrained ImageNet weights, remove the classification head, and output a 2048-dimensional visual feature vector. |
| Projection layer | Map ResNet features into the caption embedding size, such as 256, 384, or 512 dimensions. |
| Batch normalization | Stabilize projected image embeddings before the decoder. |
| Word embedding | Convert caption token IDs into dense vectors. |
| LSTM decoder | Generate vocabulary logits from the image feature plus previous caption tokens. |
| Greedy / beam inference utilities | Generate captions autoregressively during evaluation and inference. |
| BLEU evaluator | Compare generated captions against reference captions using BLEU-1 through BLEU-4. |

During training, the decoder used teacher forcing: the model received ground-truth previous tokens and learned to predict the next token. During inference, it generated one token at a time from its own previous output until `<EOS>` or the maximum length was reached.

## Resource-aware design

The most important performance intervention was freezing the CNN backbone.

Without freezing, backpropagation through ResNet50 stores far more intermediate activations. With freezing, the implementation runs the backbone under `torch.no_grad()` and keeps it in evaluation mode, while the projection layer and LSTM decoder remain trainable.

This reduced documented VRAM usage from approximately 800 MB to 300 MB per batch and allowed training with batch size 8 on a 2GB NVIDIA Quadro M1000M.

The trade-off was intentional:

- gain: memory reduction, faster iteration, lower hardware barrier;
- cost: the visual encoder could not adapt deeply to Flickr8k;
- mitigation: ImageNet-pretrained visual features were strong enough for a baseline captioning architecture.

## Implementation modules

The repository was organized as a reproducible experiment package.

| Module | Responsibility |
| --- | --- |
| `model.py` | Defines `EncoderCNN`, `DecoderRNN`, and `ImageCaptioningModel`. |
| `dataloader.py` | Loads Flickr8k images and captions into PyTorch batches. |
| `vocabulary.py` | Builds token mappings, special tokens, and word-index conversion. |
| `train.py` | Handles training, validation, gradient clipping, checkpointing, seeds, and CSV logs. |
| `infer.py` | Generates captions for individual images or split samples. |
| `evaluate_bleu.py` | Computes BLEU scores across validation or test data. |
| `utils.py` | Provides beam search, model loading, image preprocessing, and device utilities. |
| notebooks | Cover exploration, data-loader tests, training, qualitative evaluation, and hyperparameter comparison. |
| report | Contains the LaTeX research report and experimental analysis. |

The training loop used Adam optimization, cross-entropy loss with `<PAD>` ignored, gradient clipping with max norm 5.0, checkpoint saving, validation monitoring, deterministic seeds, and optional early stopping.

## Hyperparameter study

Seven configurations were trained and compared.

| Configuration | Embedding | LSTM layers | BLEU-1 | BLEU-4 | Validation loss | Rank |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| finetune_2layer | 384 | 2 | 0.1933 | 0.0151 | 3.2891 | 1 |
| deep_3layer | 256 | 3 | 0.1941 | 0.0154 | 3.4157 | 2 |
| 2gb_local_gpu | 256 | 1 | 0.1951 | 0.0141 | 3.3558 | 3 |
| baseline_1layer | 256 | 1 | 0.1906 | 0.0151 | 3.3337 | 4 |
| standard_2layer | 256 | 2 | 0.1893 | 0.0148 | 3.2815 | 5 |
| conservative_2layer | 256 | 2 | 0.1853 | 0.0130 | 3.4260 | 6 |
| large_2layer_512 | 512 | 2 | 0.1592 | 0.0121 | 3.6912 | 7 |

The selected configuration was not the absolute highest BLEU-1 row. It was chosen as the best combined result because it balanced BLEU performance, validation loss, generalization, and training stability.

## What the experiments proved

The project produced four practical findings.

First, encoder freezing was the enabling constraint strategy. It made local training possible and gave the team a practical baseline before moving to larger GPU experiments.

Second, larger capacity was not automatically better. The 512-dimensional configuration performed worst, with BLEU-1 of 0.1592 and validation loss of 3.6912.

Third, depth had mixed effects. The 3-layer LSTM produced strong BLEU scores but showed higher validation loss, indicating overfitting risk.

Fourth, metric interpretation required judgment. BLEU, validation loss, qualitative sample captions, and overfitting behavior had to be read together.

## Roles and collaboration

The project had a clear division of engineering work:

- data pipeline engineering and BLEU evaluation;
- model architecture design and theoretical framing;
- training loop optimization, loss handling, and hyperparameter tuning.

The public portfolio page does not publish student IDs or email addresses. It focuses on the engineering contribution and reproducible technical evidence.

## Security, privacy, and data boundaries

The project used a public dataset and did not process private user data. Still, the implementation followed important research hygiene boundaries:

- validation and test data used the training vocabulary to avoid leakage;
- generated examples were treated as model outputs, not factual claims about real people;
- local checkpoints and downloaded datasets were not committed to the repository because of size and reproducibility boundaries;
- public documentation explained how to reproduce the environment without publishing local machine paths or private execution records.

## Failure modes and recovery behavior

The project documented several realistic failure cases.

| Failure mode | Mitigation |
| --- | --- |
| CUDA out-of-memory | Freeze encoder, reduce batch size, or reduce embedding and hidden dimensions. |
| LSTM gradient explosion | Use gradient clipping with max norm 5.0. |
| Padding dominating loss | Ignore `<PAD>` token with `ignore_index=0`. |
| Rare-word overfitting | Use vocabulary frequency threshold of 5 and map rare words to `<UNK>`. |
| Validation stagnation | Save best checkpoint and use patience-based stopping when appropriate. |
| Over-capacity model | Compare validation loss, BLEU, and train-validation gaps before selecting. |

## Limitations

This was a baseline deep learning project, not a production captioning service.

Known limitations include:

- no attention mechanism;
- no Transformer decoder;
- no ensemble;
- no data augmentation;
- no end-to-end fine-tuning of the visual backbone in the selected resource-efficient path;
- BLEU can understate semantic quality when a generated caption is valid but uses different wording from references;
- Flickr8k is small compared with modern vision-language datasets.

These limitations are useful rather than embarrassing. They make the project clear: the goal was to understand and engineer the encoder-decoder baseline under constraints.

## Outcome

The project produced a complete image-captioning research pipeline:

- modular PyTorch encoder-decoder implementation;
- Flickr8k data pipeline and vocabulary system;
- training and validation scripts with checkpointing;
- inference and BLEU evaluation tooling;
- seven trained configuration comparisons;
- a 30-page technical report with experiment analysis;
- a practical demonstration that model efficiency and capacity discipline can matter more than raw model size.

Related reusable concept: [Resource-Efficient Multimodal Deep Learning](/insights/articles/resource-efficient-multimodal-deep-learning/).
