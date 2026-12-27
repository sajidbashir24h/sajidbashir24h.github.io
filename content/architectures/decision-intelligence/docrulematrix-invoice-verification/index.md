---
title: "DocRuleMatrix: Would You Pay This Invoice?"
project_id: "docrulematrix-invoice-verification"
seo_title: "DocRuleMatrix: Checking AI-Extracted Invoice Data"
date: 2026-12-27
description: "Case study: AI misreads invoices, and people trust the screen. How 13 fixed rules and one research-based picture stop wrong data before money moves."
categories: ["Decision Intelligence"]
category_slug: "decision-intelligence"
technologies: ["Python", "Flask", "JavaScript", "D3.js", "SVG", "REST API", "GitHub Actions"]
industries: ["Accounting", "Accounts Payable", "Document AI", "Financial Operations", "Data Visualization"]
capabilities: ["Document Data Validation", "Interactive Data Visualization", "Human-in-the-Loop Review", "Explainable Rules", "What-If Analysis", "Automated Testing", "Accessible Design"]
tags: ["AI invoice verification", "invoice validation rules", "document AI", "human in the loop", "D3.js visualization", "RuleMatrix", "Python Flask", "TU Wien"]
featured: true
focus: "Checking AI-extracted data before money moves"
evidence: "Live demo, GitHub repository with source code, 21 automated tests and two test datasets"
canonical_path: "/architectures/decision-intelligence/docrulematrix-invoice-verification/"
live_app_url: "https://tuwienprojects.github.io/docrulematrix/demo/index.html"
github_url: "https://github.com/TuWienProjects/docrulematrix"
---

> **Confidentiality notice:** This is my solo project for the Visualization course at TU Wien. All invoices, suppliers and bank accounts in it are synthetic. Student numbers, course correspondence and local file paths are left out.

{{< invoice-scan-check >}}

## The business problem

Typing invoices by hand is slow, so companies let AI read them. The data comes back neat, and somebody presses "pay". Four things can go wrong, and all four are documented:

| What goes wrong | Evidence |
| --- | --- |
| **AI misreads values** | In a test of eight AI models, the best reached 92.7% overall accuracy on scanned invoices. Bank account numbers were read significantly worse than other fields. [[1]](https://arxiv.org/abs/2509.04469) |
| **AI makes numbers fit** | Researchers saw models change a line price, or invent a tax line, so that the sum matches the total. [[2]](https://arxiv.org/abs/2605.22413) |
| **People trust the screen** | Beginners and experts both overlook mistakes made by automation, and training does not prevent it. [[3]](https://doi.org/10.1177/0018720810376055) |
| **Criminals target payments** | The FBI received reports of $3.05 billion in losses from business email compromise in 2025. The scam targets companies that work with suppliers and pay by transfer. [[4]](https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf) |

Sometimes AI is not even to blame. In the invoice above, the wrong VAT is printed on the page. A perfect reader would copy it perfectly.

## The gap

| Usual answer | What it leaves open |
| --- | --- |
| Check everything by hand | The time AI was supposed to save |
| Trust the AI's confidence score | A model can be sure and wrong |
| List the failed checks | Explains one invoice, but not which errors belong together or which checks are useful |
| Explain the AI model | Tells you why it answered, not whether the invoice is right |

What is missing is a step between reading and paying that tests the data itself, gives a reason, and shows the whole pile at once.

## The solution

DocRuleMatrix runs 13 fixed checks on every invoice and gives one of three results:

| Result | When | Test invoices |
| --- | --- | --- |
| **Invalid** | The arithmetic is wrong or required data is missing | 925 |
| **Human review** | Something looks odd, such as an unknown bank account | 835 |
| **Pass** | No check complains | 290 |

A person in accounts payable sees what is wrong with one invoice. The developer who maintains the checks sees whether the checks themselves make sense.

{{< invoice-flow-film >}}

### How to read it

- **Left:** invoices flow down past the rules and leave at the first one they fail.
- **Middle:** each row is a rule and each column a field on the invoice. A filled cell means the rule reads that field. Connected dots mean two rules catch the same mistake.
- **Right:** how often each rule fails, and how often it could not check at all.

## The science behind the picture

The layout adapts [RuleMatrix](https://doi.org/10.1109/TVCG.2018.2864812), a research visualization by Ming, Qu and Bertini. They used it to explain what a machine learning model had learned. I used it for rules that are already known, and asked a different question: *are these the right rules?*

In the authors' own study, nine people without experience in this kind of model explanation answered 120 of 126 questions correctly. That speaks for the drawing. It says nothing about my version, which has not had a user study.

## How it is built

```text
Invoice data (JSON)
   │  engine.py         13 rules, exact decimal arithmetic, a reason for every result
   ▼
Rule results            computed once at startup
   │  data_loader.py    one shared filter, counted once per view
   ▼
JSON API (Flask)        summary, matrix, flow, rule pairs, invoice details
   │  app.js + one file per view
   ▼
Browser (D3, SVG)       a click changes the filter, and all views follow
```

**Money is never a float.** All amounts are Python `Decimal` values, rounded the way an accountant would, and must match to the cent.

**"Could not check" is its own answer.** If there is no PDF to compare with, the rule says so. It does not quietly pass.

**The chart does not grow with the data.** The server counts and the browser draws about 700 shapes, whether there are 2,000 invoices or 50,000. One filter change took 0.04 seconds of server time for 2,050 invoices and 1.0 second for 51,250, measured once on my laptop.

**The demo needs no server.** The [online version](https://tuwienprojects.github.io/docrulematrix/demo/index.html) runs from stored results in the browser. A test sends more than 400 requests to both versions and compares the answers.

## Results: which checks matter?

Switch checks off and see which faulty invoices get through.

{{< invoice-check-switchboard >}}

- **Two checks change nothing.** Without the IBAN check digits and the VAT amount check, every invoice still gets the same result.
- **Failures come in pairs.** 419 invoices fail two checks, but only four different pairs occur.
- **Green needs a footnote.** 220 of the 290 passed invoices could not be fully checked. The result bar marks them with hatching.

These patterns come from how the test data was made. The point is that the tool makes them visible.

## Challenges and fixes

| Problem | Fix |
| --- | --- |
| Red and green looked almost the same in a simulation of red-green blindness. | I chose a new green. The color distance rose from 9 to 34, and a test keeps it above 30. |
| The matrix could claim that a rule reads a field when the code does not. | A test changes every field and checks that exactly the marked rules react. |
| A match of 100% with the expected results looked too good. | The app also shows the match without help from dataset labels: 90%. |

## How it was tested

- **21 automated tests** cover the rules, the API, the datasets, the colors and the offline demo.
- **All 2,050 invoices** get the expected rules and result. 1,844 of them do so without any label from the dataset.
- **A second dataset** of 1,000 invoices with up to four random mistakes each also matches completely, with no labels involved.

This proves that the code does what I specified. It does not prove how well the rules would work on real invoices.

## Honest limits

- The data is synthetic, and no AI model was run to read it. The mistakes were planted.
- Three of the 13 rules use Finnish formats and tax rates. Another country needs its own.
- I did not measure time or money saved, and I did not run a user study.

## What I would add next

A real extraction model in front of it, and a small set of real, anonymized invoices. That would show which mistakes AI makes in practice, and whether these 13 checks are the right ones.

## The source

You can [try the live demo](https://tuwienprojects.github.io/docrulematrix/demo/index.html) in your browser. The code, both datasets, the tests and a tutorial are public: [DocRuleMatrix on GitHub](https://github.com/TuWienProjects/docrulematrix).

The [white paper on checking AI-extracted invoices](/insights/articles/checking-ai-extracted-invoices/) explains the thinking behind it. You can also browse [more architectures](/architectures/) or [get in touch](/contact/).
