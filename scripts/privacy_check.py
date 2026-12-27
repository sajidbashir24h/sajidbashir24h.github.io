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
    "52400204",
    "12432813",
    "BI2025_gr020_52400204_12432813",
    "11945916",
    "12504616",
    "e11945916",
    "e52400204",
    "e12504616",
    "e11945916@student.tuwien.ac.at",
    "e52400204@student.tuwien.ac.at",
    "e12504616@student.tuwien.ac.at",
}

IDENTITY_URL = re.compile(
    r"https?://(?!sajidbashir24h\.github\.io|github\.com/sajidbashir24h|"
    r"github\.com/TuWienProjects/BI_2025_Assignment_3_Group_020|"
    r"github\.com/TuWienProjects/BI_2025_Assignment_1_Group_020|"
    r"github\.com/TuWienProjects/2025S_AKSTA_Case_Study_4|"
    r"github\.com/TuWienProjects/tuw-cdl-sustainable-recsys|"
    r"github\.com/TuWienProjects/supply-chain-dashboard|"
    r"github\.com/TuWienProjects/docrulematrix|"
    r"tuwienprojects\.github\.io/docrulematrix/|"
    r"doi\.org/10\.1109/TVCG\.2018\.2864812|"
    r"arxiv\.org/abs/2509\.04469|"
    r"arxiv\.org/abs/2605\.22413|"
    r"doi\.org/10\.1177/0018720810376055|"
    r"www\.ic3\.gov/AnnualReport/Reports/2025_IC3Report\.pdf|"
    r"01976fae-9132-fc8d-d7e2-9ba878824856\.share\.connect\.posit\.cloud|"
    r"econudgelivedemo-sajidbashir24h\.streamlit\.app|"
    r"docs\.google\.com/presentation/d/1MJqFlrY_dlZc2Tc0mZhb4-Ouoled-7VcCiiYyPNKKgI/edit|"
    r"github\.com/raphaelrumberg/project5-image-captioning|"
    r"adb-sajidbashir24h\.hashnode\.dev/data-gravity-in-laravel-scaling-an-lms-with-postgresql-advanced-patterns|"
    r"www\.kaggle\.com/(code|datasets)/sajidbashir24h/|"
    r"www\.linkedin\.com/pulse/forgemd-from-ai-conversations-structured-paginated-documents-bashir-g89gf/|"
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
