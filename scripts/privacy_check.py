"""Fail the public build when portfolio content violates baseline disclosure rules."""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ARCHITECTURES = ROOT / "content" / "architectures"
NOTICE = "Confidentiality notice:"

# Extend this private-denylist before publishing additional case studies.
FORBIDDEN_TERMS = {
    "MagicAI",
    "StemX",
    "MyCEO",
    "MyProtege",
    "Dataholic",
    "CommCap",
    "JustAuthors",
    "Graduate America",
    "GalileoBanking",
    "TaskGo",
    "BTCUSD",
    "EmporiumCarts",
    "LaraMint",
    "MindReaders",
    "BeePost",
    "QwikTest",
    "TopsPizza",
    "SBSS",
    "Embraino",
    "SkillX",
    "SocialX",
    "JustAuthors",
    "BLUEPRENT",
    "BuraqLive",
    "PhotoBooth",
    "RatedInfo",
    "Bullynomics",
    "LiveSmart",
    "BeLink",
    "GoBiz",
    "Sam Travel",
    "GA.EDU",
    "Myotherapy Georgia",
    "GHFP",
    "MK Quran Academy",
    "InfixLMS",
    "LMSGo",
    "Sinco",
    "NeverGonnaStop",
    "PublicityStunt",
    "SoftSolex",
    "DS Live",
    "SportsUpdates",
    "Upskill 2023",
    "DS Global School",
    "DS POS",
    "POS3",
}

IDENTITY_URL = re.compile(
    r"https?://(?!sajidbashir24h\.github\.io|github\.com/sajidbashir24h|"
    r"linkedin\.com/in/sajidbashir24h|www\.linkedin\.com/in/sajidbashir24h|"
    r"upwork\.com/freelancers|www\.upwork\.com/freelancers)[^\s)>\"]+",
    re.IGNORECASE,
)


def project_files() -> list[Path]:
    return [
        path
        for path in ARCHITECTURES.rglob("index.md")
        if path.parent != ARCHITECTURES and path.parent.parent != ARCHITECTURES
    ]


def main() -> int:
    failures: list[str] = []
    for path in project_files():
        text = path.read_text(encoding="utf-8")
        relative = path.relative_to(ROOT)
        if NOTICE not in text:
            failures.append(f"{relative}: missing mandatory confidentiality notice")
        for term in FORBIDDEN_TERMS:
            if re.search(rf"\b{re.escape(term)}\b", text, re.IGNORECASE):
                failures.append(f"{relative}: contains forbidden identity term '{term}'")
        for match in IDENTITY_URL.findall(text):
            failures.append(f"{relative}: contains unapproved external URL '{match}'")

    if failures:
        print("Privacy check failed:")
        print("\n".join(f"- {failure}" for failure in failures))
        return 1
    print(f"Privacy check passed for {len(project_files())} published project(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
