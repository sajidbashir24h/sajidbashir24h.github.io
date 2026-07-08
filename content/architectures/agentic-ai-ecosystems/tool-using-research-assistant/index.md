---
title: "Building a Tool-Using AI Research Assistant"
project_id: "tool-using-research-assistant"
seo_title: "LangGraph Tool-Using Research Assistant Case Study"
date: 2026-07-04
description: "A source-verified case study of a Python assistant that shares one LangGraph tool-calling executor across command-line and Streamlit chat interfaces."
categories: ["Agentic AI Ecosystems"]
category_slug: "agentic-ai-ecosystems"
technologies: ["Python", "LangGraph", "LangChain", "OpenAI API", "Tavily", "Streamlit"]
industries: ["Research", "Developer Tools", "Artificial Intelligence"]
capabilities: ["Agent Orchestration", "Tool Use", "Web Search", "Conversational AI", "Session State"]
tags: ["LangGraph case study", "tool-calling agent", "AI web search", "Streamlit chatbot", "Python agent architecture"]
featured: true
focus: "Shared agent orchestration across CLI and browser interfaces"
evidence: "2024–2025"
visual_case: true
---

> **Confidentiality notice:** This page was checked against the complete application repository. The visual gallery reproduces real source excerpts with secrets and local paths excluded. No production scale, performance, citation, persistence, deployment, or business-result claims are made.

## What was actually built

This project is a compact conversational assistant with two interfaces: a terminal loop and a Streamlit browser page. Both call the same LangGraph executor. The executor wraps an OpenAI chat model and exposes one Tavily search tool, allowing the model to decide whether a prompt needs web search.

The repository contains four application modules, environment-based credentials, dependency pins, a development log, and setup documentation. It is a functional prototype rather than a production research platform.

| Implemented scope | Repository evidence |
|---|---|
| Interfaces | `main.py` command loop and `streamlit_ui.py` chat page |
| Agent factory | `agent/agent.py` creates one tool-calling executor |
| External tool | `agent/search_tool.py` instantiates `TavilySearchResults` |
| Conversation state | In-memory message arrays in the active CLI or Streamlit session |
| Configuration | OpenAI and Tavily credentials loaded from environment variables |

## Source-backed visual proof

{{< project-proof-gallery label="Source evidence from the tool-using assistant" captions="Streamlit adapter: browser input, session messages, graph invocation, and chat rendering.|Agent factory: the configured chat model and Tavily tool are passed to LangGraph’s tool-calling executor.|Runtime boundary: a minimal Tavily adapter and the command-line conversation-state loop." >}}

These are evidence views, not conceptual mockups. They show the small amount of code responsible for each public capability and make the prototype’s boundaries visible.

## Users and workflow

The documented user is a person asking general questions through either a terminal or browser. In the browser flow, Streamlit accepts a prompt, appends a `HumanMessage` to session state, invokes the graph, stores the returned messages, and renders the conversation. The command-line flow performs the same sequence in a process-local dictionary.

```text
question → append message → invoke shared graph
                                 ↓
                         model may call Tavily
                                 ↓
                    returned messages → interface
```

There is no login, role model, administration area, saved conversation store, or separate dashboard in this repository. Those screens should not be implied by the portfolio.

## Modules and responsibilities

- `main.py` loads configuration, checks the OpenAI key shape, creates the graph, and runs the terminal input loop;
- `streamlit_ui.py` creates the browser chat, keeps messages in Streamlit session state, shows a thinking spinner, and renders returned messages;
- `agent/agent.py` creates `ChatOpenAI`, registers the search tool, and returns the LangGraph tool-calling executor;
- `agent/search_tool.py` exposes LangChain’s `TavilySearchResults` with its default construction;
- `.env` holds local credentials and is excluded from the public evidence.

## State, permissions, and data

The state domain is a sequence of LangChain messages. It exists only in the running process or browser session. The application sends prompts and relevant message history to the configured model provider; a model-selected search can also send a query to Tavily.

The prototype has one effective user role and no application-level authorization gates. Its meaningful execution gate is the model’s tool-calling decision: respond with the model or invoke the registered search tool before producing the next message.

## Security and failure behavior

Credentials are loaded from `.env`, and the terminal entry point rejects a missing or incorrectly prefixed OpenAI key. The browser entry point reports a missing OpenAI key and stops rendering the app. Keys are not placed in browser JavaScript by the checked source.

The repository does not implement explicit request timeouts, retries, rate-limit handling, tool-result validation, moderation, audit logs, or user-visible recovery for provider failures. Exceptions from model or search calls can interrupt the request. Those are limitations, not hidden production features.

## Testing, performance, and observability

The development log records manual functional checks of conversation and search behavior. No automated test suite, load test, benchmark, tracing integration, token ledger, or service-level target is present in this repository. The code therefore supports a capability demonstration, but not reproducible reliability or performance claims.

## Engineering choices and alternatives

Sharing one graph factory between terminal and browser interfaces avoids duplicating agent configuration. Streamlit provides a short path to a stateful chat demonstration, while the CLI keeps the execution loop easy to inspect.

A direct API service with a separate frontend would support authentication, durable threads, background work, and broader clients, but would add deployment and state-management scope absent from this prototype. A production continuation should introduce typed configuration, explicit provider error mapping, bounded execution, persisted threads, structured source handling, automated tests, and request telemetry.

## Outcome

The defensible outcome is a working learning prototype that connects a chat model, a single search tool, and two interfaces through one shared executor. Its portfolio value is the visible orchestration boundary—not unsupported claims of a production research system.

Explore the reusable principle in [Evidence Before Automation](/insights/articles/evidence-before-automation/), browse other [agentic AI architectures](/architectures/?category=agentic-ai-ecosystems), or [discuss a production agent boundary](/contact/).
