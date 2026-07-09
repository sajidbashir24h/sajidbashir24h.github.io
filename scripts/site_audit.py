"""Release audit for the generated Hugo portfolio using only the Python standard library."""

from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
BASE_URL = "https://sajidbashir24h.github.io/"
BAD_ENCODING = re.compile(r"Ã|Â|â€|ï¿½")
TITLE_MIN = 20
TITLE_MAX = 130
DESCRIPTION_MIN = 80
DESCRIPTION_MAX = 220
ASSET_BUDGETS = {".css": 160_000, ".js": 50_000, ".jpg": 500_000, ".jpeg": 500_000, ".png": 1_500_000, ".webp": 500_000}
TOTAL_SITE_BUDGET = 11_000_000


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.title = ""
        self.in_title = False
        self.in_head = False
        self.h1 = 0
        self.meta: list[dict[str, str]] = []
        self.links: list[dict[str, str]] = []
        self.images: list[dict[str, str]] = []
        self.canonicals: list[str] = []
        self.html_lang = ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key: value or "" for key, value in attrs}
        if tag == "html":
            self.html_lang = values.get("lang", "")
        elif tag == "head":
            self.in_head = True
        elif tag == "title" and self.in_head:
            self.in_title = True
        elif tag == "h1":
            self.h1 += 1
        elif tag == "meta":
            self.meta.append(values)
        elif tag == "a":
            self.links.append(values)
        elif tag == "img":
            self.images.append(values)
        elif tag == "link" and "canonical" in values.get("rel", "").split():
            self.canonicals.append(values.get("href", ""))

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        elif tag == "head":
            self.in_head = False

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title += data


def meta_content(parser: PageParser, name: str) -> str:
    for item in parser.meta:
        if item.get("name") == name or item.get("property") == name:
            return item.get("content", "")
    return ""


def public_target(url: str, page_url: str) -> Path | None:
    absolute = urljoin(page_url, url)
    parsed = urlparse(absolute)
    if parsed.netloc and parsed.netloc != "sajidbashir24h.github.io":
        return None
    path = unquote(parsed.path).lstrip("/")
    target = PUBLIC / path
    if parsed.path.endswith("/") or not target.suffix:
        target /= "index.html"
    return target


def main() -> int:
    errors: list[str] = []
    titles: dict[str, str] = {}
    descriptions: dict[str, str] = {}
    pages = 0

    for path in sorted(PUBLIC.rglob("*.html")):
        raw = path.read_text(encoding="utf-8")
        relative = path.relative_to(PUBLIC).as_posix()
        if "http-equiv=refresh" in raw:
            continue
        if BAD_ENCODING.search(raw):
            errors.append(f"{relative}: encoding artifact detected")
        parser = PageParser()
        parser.feed(raw)
        page_path = "/" if relative == "index.html" else "/" + relative.removesuffix("index.html")
        page_url = urljoin(BASE_URL, page_path)
        is_404 = relative == "404.html"
        pages += not is_404

        if parser.html_lang != "en":
            errors.append(f"{relative}: expected html lang=en")
        if is_404:
            if "noindex" not in meta_content(parser, "robots"):
                errors.append("404.html: missing noindex")
            continue
        description = meta_content(parser, "description")
        if not TITLE_MIN <= len(parser.title.strip()) <= TITLE_MAX:
            errors.append(f"{relative}: title length {len(parser.title.strip())}")
        if not DESCRIPTION_MIN <= len(description) <= DESCRIPTION_MAX:
            errors.append(f"{relative}: description length {len(description)}")
        if parser.h1 != 1:
            errors.append(f"{relative}: expected one H1, found {parser.h1}")
        if parser.canonicals != [page_url]:
            errors.append(f"{relative}: canonical mismatch {parser.canonicals!r}, expected {page_url}")
        if "index,follow" not in meta_content(parser, "robots"):
            errors.append(f"{relative}: page is not indexable")
        if not meta_content(parser, "og:title") or not meta_content(parser, "twitter:title"):
            errors.append(f"{relative}: incomplete social metadata")

        for value, registry, label in ((parser.title.strip(), titles, "title"), (description, descriptions, "description")):
            if value in registry:
                errors.append(f"{relative}: duplicate {label} also used by {registry[value]}")
            registry[value] = relative

        scripts = re.findall(r'<script type=application/ld\+json>(.*?)</script>', raw, re.DOTALL)
        if not scripts:
            errors.append(f"{relative}: missing JSON-LD")
        for position, script in enumerate(scripts, 1):
            try:
                json.loads(script)
            except json.JSONDecodeError as error:
                errors.append(f"{relative}: invalid JSON-LD block {position}: {error}")

        for image in parser.images:
            if not image.get("alt", "").strip():
                errors.append(f"{relative}: image missing alt text: {image.get('src', '')}")
            target = public_target(image.get("src", ""), page_url)
            if target and not target.is_file():
                errors.append(f"{relative}: missing image {image.get('src', '')}")
        for link in parser.links:
            href = link.get("href", "")
            if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
                continue
            if link.get("target") == "_blank" and "noopener" not in link.get("rel", "").split():
                errors.append(f"{relative}: unsafe external link {href}")
            target = public_target(href, page_url)
            if target and not target.is_file():
                errors.append(f"{relative}: broken internal link {href}")

    robots = (PUBLIC / "robots.txt").read_text(encoding="utf-8") if (PUBLIC / "robots.txt").is_file() else ""
    if "Sitemap: https://sajidbashir24h.github.io/sitemap.xml" not in robots:
        errors.append("robots.txt: missing canonical sitemap directive")
    if not (PUBLIC / "sitemap.xml").is_file():
        errors.append("sitemap.xml: missing")

    for asset in PUBLIC.rglob("*"):
        if asset.is_file() and asset.suffix.lower() in ASSET_BUDGETS and asset.stat().st_size > ASSET_BUDGETS[asset.suffix.lower()]:
            errors.append(f"{asset.relative_to(PUBLIC).as_posix()}: exceeds {ASSET_BUDGETS[asset.suffix.lower()] // 1000} KB performance budget")
    total_size = sum(path.stat().st_size for path in PUBLIC.rglob("*") if path.is_file())
    if total_size > TOTAL_SITE_BUDGET:
        errors.append(f"generated site exceeds {TOTAL_SITE_BUDGET // 1_000_000} MB performance budget ({total_size:,} bytes)")

    if errors:
        print("Site audit failed:\n- " + "\n- ".join(errors), file=sys.stderr)
        return 1
    print(f"Site audit passed for {pages} canonical page(s); generated size {total_size:,} bytes.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
