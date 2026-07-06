"""Apply deterministic public-catalog normalization for cards and filters."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "content" / "architectures" / "architectures.json"

LEADING_VERB = re.compile(
    r"^(Building|Engineering|Designing|Creating|Scaling|Evolving|Orchestrating|"
    r"Connecting|Delivering|Modernizing|Architecting|Integrating|Customizing|"
    r"Launching|Operating|Composing|Coordinating|Blending)\s+(?:an|a|the)?\s*",
    re.IGNORECASE,
)


def main() -> None:
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    featured = set(catalog.get("featured_projects", []))
    aliases = catalog.get("technology_aliases", {})

    for project in catalog["projects"]:
        project["featured"] = project["id"] in featured
        project["card_title"] = LEADING_VERB.sub("", project["title"]).strip()
        technologies: list[str] = []
        for value in project.get("technologies", []):
            canonical = aliases.get(value, value)
            if canonical not in technologies:
                technologies.append(canonical)
        project["technologies"] = technologies

    card_titles = [project["card_title"].casefold() for project in catalog["projects"]]
    if len(card_titles) != len(set(card_titles)):
        raise SystemExit("Card-title normalization produced a duplicate title")
    if sum(project["featured"] for project in catalog["projects"]) != 6:
        raise SystemExit("Featured project count must equal six")

    CATALOG.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Normalized {len(catalog['projects'])} catalog records; featured={len(featured)}.")


if __name__ == "__main__":
    main()
