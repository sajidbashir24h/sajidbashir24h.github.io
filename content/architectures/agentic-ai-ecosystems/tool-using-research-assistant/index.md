---
title: "Building a Tool-Using AI Research Assistant"
project_id: "tool-using-research-assistant"
seo_title: "Tool-Using AI Research Assistant"
date: 2026-07-04
description: "An agentic AI case study covering LangGraph orchestration, ReAct tool use, live web search, state management, streaming, citations, and failure recovery."
categories: ["Agentic AI Ecosystems"]
category_slug: "agentic-ai-ecosystems"
technologies: ["Python", "LangGraph", "LangChain", "OpenAI API", "Tavily", "Streamlit", "Pydantic", "Docker"]
industries: ["Research", "Developer Tools", "Artificial Intelligence"]
capabilities: ["Agent Orchestration", "Tool Use", "Web Search", "Conversational AI", "State Management", "Source Attribution"]
tags: ["LangGraph case study", "ReAct agent", "AI web search", "tool-using agent", "agentic AI architecture"]
featured: true
focus: "Agent orchestration and evidence retrieval"
evidence: "150+ hours · 2024–2025"
visual_case: true
---

> **Confidentiality notice:** Names, credentials, private endpoints, user conversations, and deployment details are excluded. Interface demonstrations use synthetic questions and results.

## Executive summary

This project transformed a conversational model into a tool-using research assistant. Instead of answering every question from model memory, the agent could decide when current evidence was required, call a web-search tool, inspect the observation, repeat the search when necessary, and return a source-aware response.

The work covered the complete agent loop: LangGraph state, ReAct-style reasoning and action, OpenAI model integration, Tavily search, multi-turn history, streaming, CLI and Streamlit interfaces, configuration, logging, timeout handling, and graceful degradation.

| Scope | Evidence |
|---|---|
| Delivery | 2024–2025 · 150+ documented hours |
| Interfaces | Command line and Streamlit web application |
| Core pattern | reason → act → observe → decide → answer |
| Primary value | current, source-aware answers with an inspectable execution path |

## The problem

A normal chatbot can produce a fluent answer even when its information is old or unsupported. The system needed to distinguish questions it could answer directly from questions requiring live evidence.

The engineering challenge was not adding a search API. It was controlling the loop: preserve conversation state, select the right tool, validate its arguments, handle empty or failed searches, prevent endless execution, and clearly separate tool observations from the final answer.

## Interactive walkthrough

{{< case-interactive-demo type="agent" >}}

## Architecture

```text
CLI / Streamlit
      ↓
conversation state → agent node → decision
                                ↙       ↘
                         search tool    final response
                              ↓              ↑
                        observation ─────────┘
```

LangGraph provided the stateful execution graph. LangChain abstractions connected the model and tool contract. The search adapter returned structured titles, URLs, snippets, and relevance signals rather than raw pages.

## Engineering decisions

### Explicit state over hidden memory

Messages, tool calls, observations, and final responses remained part of one typed state. That made multi-turn behavior testable and prevented interface session state from becoming the agent’s only memory.

### Search as a governed tool

The search tool had a bounded result count, timeout, argument schema, and error path. A network failure could produce a transparent limited answer rather than terminating the conversation.

### Termination as a first-class rule

The graph needed to stop when evidence was sufficient, when a tool failed beyond its retry boundary, or when the maximum step count was reached. Autonomy without termination is an availability risk.

### Sources belong to the answer contract

Retrieved URLs and titles remained attached to the synthesis path. Citation was not decorative metadata added after generation.

## Technology and contribution

- Python with type hints, Pydantic validation, async HTTP, and environment-based configuration;
- LangGraph orchestration and LangChain model/tool abstractions;
- OpenAI chat models with streaming and configurable model selection;
- Tavily live search with result parsing, ranking, and source attribution;
- Streamlit session state and chat components plus a lightweight CLI;
- request, tool, error, token, and execution-time logging;
- Docker- and cloud-ready packaging without exposing credentials to clients.

## Failure modes addressed

- stale answers when live evidence was required;
- malformed tool arguments;
- search timeouts, rate limits, and empty result sets;
- conversation histories exceeding context limits;
- repeated tool calls without progress;
- source duplication and conflicting evidence;
- API keys leaking into source control or browser code.

## Outcome and lessons

The result was a reusable agent foundation rather than a one-purpose search demo. New tools could join through explicit contracts, while both interfaces consumed the same graph.

The deeper lesson was that tool use does not make an agent reliable by itself. Reliability came from bounded authority, visible state, typed inputs, evidence retention, termination rules, and failure behavior.

## Discuss a similar system

If you are moving from a chatbot to an agent that searches, calls APIs, or completes workflows, [share the intended tools and decision boundary](/contact/).
