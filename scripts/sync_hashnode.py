"""Synchronize Hashnode RSS metadata into the single Insights JSON catalogue."""

from __future__ import annotations

import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import timezone
from email.utils import parsedate_to_datetime
from html import unescape
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "content" / "insights" / "insights.json"
FEEDS = {
    "Data Science": "https://ds-sajidbashir24h.hashnode.dev/rss.xml",
    "Advanced Databases": "https://adb-sajidbashir24h.hashnode.dev/rss.xml",
    "Cloud & AWS": "https://cloud-sajidbashir24h.hashnode.dev/rss.xml",
    "Machine Learning": "https://ml-sajidbashir24h.hashnode.dev/rss.xml",
}
REQUIRED_FIELDS = {"title", "date", "tags", "source", "category", "summary", "read_more_url"}


class TextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.parts: list[str] = []

    def handle_data(self, data: str) -> None:
        self.parts.append(data)


def clean_text(value: str, limit: int = 220) -> str:
    parser = TextExtractor()
    parser.feed(value or "")
    text = re.sub(r"\s+", " ", unescape(" ".join(parser.parts))).strip()
    text = re.sub(r"^(?:Introduction|Summary)\s+", "", text, flags=re.IGNORECASE)
    if any(marker in text for marker in ("â", "Â", "Ã")):
        try:
            text = text.encode("latin-1").decode("utf-8")
        except (UnicodeEncodeError, UnicodeDecodeError):
            pass
    if len(text) <= limit:
        return text
    return text[: limit - 1].rsplit(" ", 1)[0] + "…"


def child_text(item: ET.Element, name: str) -> str:
    node = item.find(name)
    return (node.text or "").strip() if node is not None else ""


def existing_entries() -> list[dict[str, object]]:
    try:
        value = json.loads(OUTPUT.read_text(encoding="utf-8"))
        return value if isinstance(value, list) else []
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def fetch_feed(category: str, url: str) -> list[dict[str, object]]:
    request = urllib.request.Request(url, headers={"User-Agent": "MuhammadSajidBashirPortfolio/1.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        root = ET.fromstring(response.read())

    entries: list[dict[str, object]] = []
    for item in root.findall("./channel/item"):
        title = clean_text(child_text(item, "title"), 180)
        read_more_url = child_text(item, "link").split("?", 1)[0]
        published_raw = child_text(item, "pubDate")
        if not title or not read_more_url or not published_raw:
            continue
        published = parsedate_to_datetime(published_raw)
        if published.tzinfo is None:
            published = published.replace(tzinfo=timezone.utc)
        tags = [clean_text(node.text or "", 50) for node in item.findall("category")]
        entries.append(
            {
                "title": title,
                "date": published.strftime("%Y-%m-%d"),
                "tags": [tag for tag in tags if tag][:6],
                "source": "Hashnode",
                "category": category,
                "summary": clean_text(child_text(item, "description")),
                "read_more_url": read_more_url,
            }
        )
    return entries


def validate_entries(entries: list[dict[str, object]]) -> None:
    errors: list[str] = []
    for position, entry in enumerate(entries, start=1):
        missing = sorted(REQUIRED_FIELDS.difference(entry))
        if missing:
            errors.append(f"item {position}: missing {', '.join(missing)}")
        if not isinstance(entry.get("tags"), list):
            errors.append(f"item {position}: tags must be an array")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(entry.get("date", ""))):
            errors.append(f"item {position}: date must use YYYY-MM-DD")
        target = str(entry.get("read_more_url", ""))
        if not (target.startswith("https://") or (entry.get("source") == "Local" and target.startswith("/"))):
            errors.append(f"item {position}: read_more_url must be HTTPS, or a root-relative URL for Local entries")
    if errors:
        raise ValueError("Invalid Insights catalogue:\n- " + "\n- ".join(errors))


def main() -> int:
    previous = existing_entries()
    previous_by_url = {str(entry.get("read_more_url", "")): entry for entry in previous}
    entries = [entry for entry in previous if entry.get("source") != "Hashnode"]
    failed: set[str] = set()
    for category, url in FEEDS.items():
        try:
            entries.extend(fetch_feed(category, url))
        except Exception as error:
            failed.add(category)
            print(f"Hashnode sync warning ({category}): {error}", file=sys.stderr)

    if failed:
        # Normalized public categories intentionally differ from feed labels. Retain
        # the prior external catalogue and let URL de-duplication replace entries
        # from feeds that did succeed.
        entries.extend(entry for entry in previous if entry.get("source") == "Hashnode")
    if not entries:
        print("Hashnode sync retained the existing catalogue: no feeds were available.", file=sys.stderr)
        return 0

    for entry in entries:
        if entry.get("source") == "Hashnode":
            prior = previous_by_url.get(str(entry.get("read_more_url", "")), {})
            entry["showHomePage"] = bool(prior.get("showHomePage", False))
            entry["featured"] = bool(prior.get("featured", prior.get("showHomePage", False)))

    unique = {str(entry["read_more_url"]): entry for entry in entries}
    ordered = sorted(unique.values(), key=lambda entry: str(entry["date"]), reverse=True)
    validate_entries(ordered)
    OUTPUT.write_text(json.dumps(ordered, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    from normalize_insights_catalog import main as normalize_catalog

    normalize_catalog()
    print(f"Saved {len(ordered)} insights to {OUTPUT.relative_to(ROOT)}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
