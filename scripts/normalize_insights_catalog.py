"""Normalize the public Insights catalogue for consistent cards and filters."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "content" / "insights" / "insights.json"
ARCHITECTURES = ROOT / "content" / "architectures" / "architectures.json"

FEATURED_URLS = {
    "/insights/articles/checking-ai-extracted-invoices/",
    "/insights/articles/designing-honest-dashboards-supply-chain/",
    "/insights/articles/cost-aware-multi-model-ai-saas/",
    "/insights/articles/event-driven-modular-enterprise-platforms/",
    "/insights/articles/trustworthy-ratings-reputation-systems/",
    "https://cloud-sajidbashir24h.hashnode.dev/agentic-applications-amazon-bedrock-workshop",
    "https://cloud-sajidbashir24h.hashnode.dev/aws-scalable-web-app-runbook",
    "https://adb-sajidbashir24h.hashnode.dev/data-gravity-in-laravel-scaling-an-lms-with-postgresql-advanced-patterns",
}

TAG_ALIASES = {
    "generative ai": "Generative AI", "agentic ai": "Agentic AI", "ai": "Artificial Intelligence",
    "mlarchitecture": "ML Architecture", "mltutorials": "Machine Learning Tutorials",
    "postgresql-performance": "PostgreSQL Performance", "postgresql": "PostgreSQL",
    "backend": "Backend Engineering", "backend development": "Backend Engineering",
    "cloud architecture": "Cloud Architecture", "cloud": "Cloud Computing", "devops": "DevOps",
    "infrastructure": "Cloud Infrastructure", "data-engineering": "Data Engineering",
    "data visualization": "Data Visualization", "information-design": "Information Design",
    "colortheory": "Color Theory", "ux design": "UX Design", "chart-design": "Chart Design",
    "gestalt-principles": "Gestalt Principles", "human-perception": "Human Perception",
    "attention-mechanism": "Visual Attention", "query-optimization": "Query Optimization",
    "distributed system": "Distributed Systems", "transactions": "Transactions",
    "data-consistency": "Data Consistency", "database design": "Database Design",
    "fragmentation": "Data Fragmentation", "python beginner": "Python Fundamentals",
    "devtools": "Developer Tools", "neural networks": "Neural Networks",
    "visualization": "Data Visualization",
}

MOJIBAKE = {"â€“": "–", "â€”": "—", "â€™": "’", "â€¦": "…"}


def clean_text(value: str) -> str:
    for broken, fixed in MOJIBAKE.items():
        value = value.replace(broken, fixed)
    return re.sub(r"\s+", " ", value).strip()


def category_for(item: dict) -> str:
    title, old = item["title"].lower(), item.get("category", "").lower()
    if any(term in title for term in ("visual", "brain sees", "academic impact")):
        return "Trust, Product & Visualization"
    if any(term in title for term in ("bedrock", "neural network", "python libraries", "ai saas", "evidence before automation")):
        return "AI & Agentic Systems"
    if "cloud" in old or "aws" in title:
        return "Cloud & Platform Engineering"
    if "database" in old or any(term in title for term in ("distributed query", "distributed transaction", "distributed data", "postgresql")):
        return "Data & Database Engineering"
    if old in {"responsible technology", "trust & decision systems"} or any(term in title for term in ("trust", "reputation", "manipulative")):
        return "Trust, Product & Visualization"
    if old == "data science":
        return "Data & Database Engineering"
    if old == "platform engineering":
        return "Cloud & Platform Engineering"
    return "Software & Systems Architecture"


def normalize_tag(raw: str) -> str | None:
    tag = clean_text(raw).strip("# ")
    if not tag or "…" in tag or ("," in tag and len(tag) > 35):
        return None
    return TAG_ALIASES.get(tag.lower(), tag)


def main() -> None:
    items = json.loads(CATALOG.read_text(encoding="utf-8"))
    architecture_catalog = json.loads(ARCHITECTURES.read_text(encoding="utf-8"))
    periods = architecture_catalog.get("project_periods", {})
    insight_years: dict[str, list[int]] = {}
    for project in architecture_catalog.get("projects", []):
        period = project.get("project_period") or periods.get(project.get("id"), "")
        years = [int(year) for year in re.findall(r"\b(?:19|20)\d{2}\b", str(period))]
        for insight_url in project.get("related_insights", []):
            insight_years.setdefault(insight_url, []).extend(years)
    for item in items:
        for field in ("title", "summary", "source"):
            item[field] = clean_text(item[field])
        item["category"] = category_for(item)
        tags, seen = [], set()
        for raw_tag in item.get("tags", []):
            tag = normalize_tag(raw_tag)
            key = tag.casefold() if tag else ""
            if tag and key not in seen:
                seen.add(key)
                tags.append(tag)
        if not tags and "academic impact of ai tools" in item["title"].lower():
            tags = ["Artificial Intelligence", "Education Research", "Survey Analysis"]
        item["tags"] = tags[:6]
        item["featured"] = item["read_more_url"] in FEATURED_URLS
        item["showHomePage"] = item["featured"]
        years = insight_years.get(item["read_more_url"], [])
        if years:
            first, last = min(years), max(years)
            item["project_period"] = str(first) if first == last else f"{first}–{last}"
        else:
            item["project_period"] = item["date"][:4]
    CATALOG.write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Normalized {len(items)} insights; featured {sum(item['featured'] for item in items)}.")


if __name__ == "__main__":
    main()
