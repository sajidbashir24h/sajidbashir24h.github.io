"""Generate the local-only interview memory page from public metadata and the private mapping log."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "content" / "architectures" / "architectures.json"
RAW = ROOT / "portfolio_projects_raw"
LOG = RAW / "00_PUBLICATION_LOG.md"
OUTPUT = RAW / "PROJECT_INTERVIEW_MEMORY.md"

LEADING_VERB = re.compile(
    r"^(Building|Engineering|Designing|Creating|Scaling|Evolving|Orchestrating|"
    r"Connecting|Delivering|Modernizing|Architecting|Integrating|Customizing|"
    r"Launching|Operating|Composing|Coordinating|Blending)\s+(?:an|a|the)?\s*",
    re.IGNORECASE,
)


def source_map(log_text: str) -> dict[str, list[str]]:
    mapped: dict[str, list[str]] = {}
    for line in log_text.splitlines():
        if not line.startswith("|") or "/architectures/" not in line:
            continue
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        if len(cells) < 5:
            continue
        path = cells[4].strip("`")
        mapped[path] = re.findall(r"`([^`]+)`", cells[1])
    return mapped


def main() -> None:
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    categories = {item["slug"]: item["label"] for item in catalog["categories"]}
    periods = catalog["project_periods"]
    featured = set(catalog.get("featured_projects", []))
    sources = source_map(LOG.read_text(encoding="utf-8"))

    lines = [
        "# Project Interview Memory",
        "",
        "> Local-only working page. It is intentionally stored with private source material and excluded from the public site and Git.",
        "",
        "Use each entry as a short interview prompt: problem, architecture, controls, failure behavior, and value. Open the linked private source only when preparing locally.",
        "",
        f"**Projects:** {len(catalog['projects'])}  ",
        f"**Featured portfolio anchors:** {len(featured)}  ",
        "**Public architecture categories:** 5",
        "",
    ]

    for number, project in enumerate(catalog["projects"], 1):
        title = project.get("card_title") or LEADING_VERB.sub("", project["title"]).strip()
        category = categories.get(project["category"], project["category"])
        period = periods.get(project["id"], "Review source")
        source_files = sources.get(project["detail_url"], [])
        lines.extend(
            [
                f"## {number:02d}. {title}",
                "",
                f"- **Category:** {category}",
                f"- **Project period:** {period}",
                f"- **Portfolio role:** {'Featured anchor' if project['id'] in featured else 'Supporting case study'}",
                f"- **Summary:** {project['summary']}",
                f"- **Technologies:** {', '.join(project.get('technologies', []))}",
                f"- **Capabilities:** {', '.join(project.get('capabilities', []))}",
                f"- **Industries:** {', '.join(project.get('industries', []))}",
                f"- **Public page:** `{project['detail_url']}`",
                "- **Interview cue:** Explain the operating problem, component ownership, one important state gate, one failure/recovery path, and the capability created.",
            ]
        )
        if source_files:
            links = ", ".join(f"[{path}]({path.replace(' ', '%20')})" for path in source_files)
            lines.append(f"- **Private source:** {links}")
        else:
            lines.append("- **Private source:** Verify the publication log mapping before interview use.")
        lines.append("")

    OUTPUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"Generated {OUTPUT.relative_to(ROOT)} with {len(catalog['projects'])} project entries.")


if __name__ == "__main__":
    main()
