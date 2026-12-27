---
title: "Five Euros Too Much: Checking Invoices That AI Has Read"
seo_title: "Checking AI-Extracted Invoices: A Technical White Paper"
date: 2026-12-27
lastmod: 2026-12-27
description: "A technical white paper on what goes wrong when AI reads invoices, what research says about it, and how 13 fixed rules catch mistakes before money moves."
content_type: "article"
source: "Local"
tags: ["Document AI", "Data Validation", "Human in the Loop", "Data Visualization", "Python", "D3.js", "Accounts Payable", "Software Testing"]
keywords: ["AI invoice verification", "invoice data extraction validation", "document AI validation rules", "human in the loop invoice processing", "RuleMatrix", "D3.js rule visualization", "Python Decimal invoice"]
canonical_url: "https://sajidbashir24h.github.io/insights/articles/checking-ai-extracted-invoices/"
---

{{< invoice-scan-check >}}

The VAT on this invoice is five euros too high. The mistake is printed on the page, so even a perfect reader would copy it. And software that reads invoices is not perfect. When it gets a number wrong, there is no smudge and no question mark, just a wrong number in the right box.

This paper is about what should happen between reading and paying. It is based on DocRuleMatrix, my solo project at TU Wien. The [code is on GitHub](https://github.com/TuWienProjects/docrulematrix), and the [project page](/architectures/decision-intelligence/docrulematrix-invoice-verification/) explains how it is built. You can also [try the live demo](https://tuwienprojects.github.io/docrulematrix/demo/index.html).

## The short version

- **The problem:** AI-extracted data looks equally convincing whether it is right or wrong, and people tend to believe it.
- **The gap:** confidence scores and error lists do not show whether the data is right, or whether the checks are any good.
- **The approach:** 13 fixed checks sort each invoice into *Invalid*, *Human review* or *Pass*, and give a reason.
- **The visual part:** one picture shows which checks fail, which fail together, and which never make a difference.
- **The main lesson:** checks need checking too. Two of my 13 changed no result, and most of my "passed" invoices had not been fully checked.

## 1. The problem is documented

**AI misreads invoices.** [Berghaus and colleagues](https://arxiv.org/abs/2509.04469) tested eight AI models. On clean, computer-made invoices the best one reached 96.5% overall accuracy. On scanned invoices the best result was 92.7%, and the weakest model that read the images directly got 76.0%. Bank account numbers came out significantly worse than other fields, for example because a zero was read as the letter O.

**AI can make wrong numbers fit.** This one worries me more. [Wang and colleagues](https://arxiv.org/abs/2605.22413) saw models change a line price, or invent a tax line, so that everything adds up to the total. The result looks better than an honest mistake.

**People do not catch it.** [Parasuraman and Manzey](https://doi.org/10.1177/0018720810376055) reviewed the research on how people work with automation. Beginners and experts both miss its mistakes, and training does not prevent it. "Someone will look over it" is not a control.

**Payments attract criminals.** The [FBI's 2025 report](https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf) counts $3.05 billion in reported losses from business email compromise, a scam that targets companies working with suppliers and paying by transfer.

The usual answers each leave something open. Checking by hand costs the time AI saved. A confidence score can be high and wrong. A list of failed checks explains one invoice, but not the pattern. And explaining the AI model tells you why it answered, not whether the invoice is right.

## 2. Use rules where the truth is known

You could ask a second AI model to check the first. For some questions that makes sense. But whether 590.30 plus 155.53 equals 740.83 is not a matter of opinion, and a probability is the wrong kind of answer.

An invoice is full of facts that can be tested:

| Kind of check | Example | If it fails |
| --- | --- | --- |
| Completeness | Are all required fields there? | Invalid |
| Arithmetic | Does subtotal plus VAT equal the total? | Invalid |
| Check digits | Is this a possible IBAN? | Human review |
| Known data | Is this the bank account we have for this supplier? | Human review |
| Plausibility | Has this invoice number been used before? | Human review |
| Source | Does this value appear in the PDF? | Human review |

The split between the last two columns is the most important design decision. Wrong arithmetic means the data cannot be right, so no one needs to discuss it. A new bank account may be fraud, or the supplier may have changed banks. **Software can notice that. A person has to decide it.**

The whole policy fits in a few lines:

```python
def compute_route(failed_rules) -> str:
    """Invalid outranks Human review, which outranks Pass."""
    if any(r in INVALID_RULES for r in failed_rules):
        return "Invalid"
    return "Human review" if failed_rules else "Pass"
```

All 13 checks always run, even after the first failure. Whoever opens the invoice should see everything that is wrong with it, not one problem at a time.

## 3. Details that matter when it is money

**No floating point.** In most programming languages `0.1 + 0.2` is not exactly `0.3`. The usual fix is a small tolerance, but a tolerance is also a place for errors to hide. I used Python's [`Decimal`](https://docs.python.org/3/library/decimal.html) type with commercial rounding, and amounts must match to the cent.

**Every result has a reason.** A check does not return "failed". It returns what it found and what it expected:

| Check | Found | Expected |
| --- | --- | --- |
| VAT amount | 155.53 | 150.53 |
| Grand total | 740.83 | 745.83 |

This is the invoice from the top of the page. The two failed checks point to the same field. The VAT is wrong on its own, and it also breaks the total. That tells you where to look before you open the PDF.

**Four kinds of evidence.** Each result also says what it is based on: computed from the data, computed with help from a dataset label, taken from a label, or not checkable. This started as bookkeeping. It turned out to be one of the most useful parts of the project, as section 7 shows.

## 4. From lists to one picture

For one invoice, a list of errors is fine. For 2,050 it is useless. You cannot see patterns in a list.

I started from [RuleMatrix](https://doi.org/10.1109/TVCG.2018.2864812), a visualization by Yao Ming, Huamin Qu and Enrico Bertini. It explains a machine learning model by approximating it with rules and drawing them as a matrix: rules are rows, input features are columns. The idea fits invoices well, but the situation is reversed:

| | RuleMatrix | DocRuleMatrix |
| --- | --- | --- |
| Where rules come from | Learned from a model | Fixed in advance |
| Main question | What did the model learn? | Which checks fail, and do we need them all? |
| Rules per record | One applies | Several can fail |
| Inside a cell | Distribution of the data | Failures shared with another rule |

In the authors' study, nine people without experience in this kind of model explanation answered 120 of 126 questions correctly (counted from their results table). That is good evidence for the drawing. It is not evidence for my version, which has not had a user study.

The third row changed the design most. If one invoice can fail several checks, a flow chart that counts every failure would count invoices twice. So in the flow, each invoice leaves once, at the first check it fails. The other failures appear as connected dots in the matrix.

## 5. Do we need all 13 checks?

Checks tend to pile up. Someone adds one after an incident, and nobody dares to remove it. To find out what each one contributes, the tool sorts every invoice again without it.

{{< invoice-paper-figure "decides" >}}

Two checks never decide anything. The reasons are different, and that difference matters.

**The IBAN check digits are covered by logic.** If the supplier's registered account is valid, an account with wrong check digits cannot match it. So the comparison with the registry will always catch it too. This holds for any data, as long as the supplier is in the registry.

**The VAT amount check is covered by accident.** In my test data, a wrong VAT amount always broke the total as well. Real software could misread the VAT *and* the total so that they agree. Then only the VAT check would notice.

A second dataset, with up to four random mistakes per invoice, supports the caution. The same two checks again decide nothing, but so does the subtotal check, which decided 100 invoices in the first dataset. **What looks redundant depends on the mistakes you have seen so far.**

I kept all 13. The redundant ones still explain. "Not the registered account" is a warning, while "not a possible IBAN" suggests a typing or reading error.

## 6. When everything adds up and is still wrong

Arithmetic has a blind spot, and it is exactly the one from section 1. If a model reads one number wrong and adjusts the rest, the invoice is perfectly consistent. To see what my checks would do, I built that case:

{{< invoice-repair-trap >}}

Only the comparison with the source document notices. **Consistent is not the same as true.** And for a scan without text, that comparison is not possible. This is the most important open gap in the project.

## 7. "Passed" is not the same as "checked"

The last check looks for the invoice values in the text of the PDF. Of 2,050 invoices, only 120 have such text. The rest have no PDF or only a scan.

What should the check say for the others? Many systems would say nothing, and nothing looks exactly like success. Here is what that would have hidden:

{{< invoice-paper-figure "pass" >}}

In the tool, the green bar is hatched for these invoices, with the count next to it. I would argue for this in any validation system: **skipped checks should be as visible as failed ones.** Otherwise the least checked records look the cleanest.

## 8. A traffic light not everyone could read

Red, yellow and green need no legend, unless you have trouble telling red from green. [About 1 in 12 men](https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness) has some form of color blindness. I simulated the common red-green type with a [published model](https://doi.org/10.1109/TVCG.2009.113), and my first green looked almost like my red.

{{< invoice-paper-figure "colour" >}}

People with red-green blindness still see blue well, so adding blue helps. The results are also written as words everywhere, so color is never the only signal. An automated test keeps all three colors at least 30 apart in three simulated types of color blindness.

## 9. How the software works

```text
JSON files ──► rule engine ──► filter and count ──► JSON API ──► D3 views
               (Python)        (Python)             (Flask)        │
                                     ▲                             │
                                     └──── click = new filter ─────┘
```

- **Check once, count often.** The rules run once at startup, which takes about one second for 2,050 invoices. After that, a click only filters and counts.
- **One selection for all views.** Every chart asks the server with the same filter, so two charts cannot disagree about which invoices they show.
- **Send counts, not records.** The browser draws about 700 SVG elements regardless of the number of invoices. A filter change took 0.04 seconds of server time for 2,050 invoices, 0.4 for 20,500 and 1.0 for 51,250. I measured this once, on my laptop, with the data repeated to make it larger.
- **Plain JavaScript.** I had planned to use React. For a handful of views that share one state object, it would have added a build step and a second system managing the same SVG elements as D3.

Your own invoices go into a folder as one JSON file. The supplier list, expected results and PDFs are optional.

## 10. How I tested it

| Test | What it protects against |
| --- | --- |
| Compare all 3,050 invoices with their expected results | A rule that drifts from its specification |
| Run again without dataset labels | A perfect score that was partly given away |
| Change every field and see which rules react | A matrix that claims something the code does not do |
| Break an example invoice in all 512 combinations of 9 mistakes | One mistake hiding another |
| Send more than 400 requests to the server and the offline demo | Two versions that slowly grow apart |
| Measure color distance | A redesign that brings back unreadable colors |

The second row is the one I would defend in a review. The headline result is 2,050 of 2,050. But some duplicates point to originals outside the dataset, and some planted errors have no PDF, so the code can only find them through a label. Without labels, 1,844 match, or 90%. Both numbers are in the app. Showing only the first would have been true, and misleading.

## 11. What this does not show

- **Nothing about real extraction errors.** The data is synthetic and the mistakes were planted. No AI model was run. A perfect match means the code follows its specification, not that it catches 100% of real mistakes.
- **Some mistakes pass every check.** If software misreads a value and everything still adds up, only the comparison with the PDF can notice, and scans have no text to compare.
- **It is not universal.** Three checks use Finnish formats and tax rates. The tax check also ignores the invoice date, so it accepts an old rate on a new invoice.
- **No user study.** I followed established visualization guidelines, but I did not measure whether people find errors faster.

## 12. A checklist you can reuse

If AI reads documents in your company:

- [ ] Which facts can be tested exactly, without another model?
- [ ] Which failures stop the process, and which need a person?
- [ ] Does each failure show the value found and the value expected?
- [ ] Are amounts stored as decimals and compared to the cent?
- [ ] Can you see how many records a check could *not* check?
- [ ] Do you know which checks change results, and which only repeat others?
- [ ] Does your accuracy figure still hold without labels?
- [ ] Can someone who is color-blind read the result?

## Closing thought

AI made reading invoices cheap. It did not make being wrong cheap. A few well-chosen checks cover much of that gap, but only if people can see what the checks do, where they overlap and when they stayed silent.

If your team is putting AI-extracted data into a real process, [I'd like to hear about it](/contact/).

## Sources

- Berghaus, D., Berger, A., Hillebrand, L., Cvejoski, K. and Sifa, R. (2025, preprint). [Multi-Modal Vision vs. Text-Based Parsing: Benchmarking LLM Strategies for Invoice Processing](https://arxiv.org/abs/2509.04469).
- Wang, Y. et al. (2026, preprint). [From Recognition to Reasoning: Benchmarking and Enhancing MLLMs on Real-World Receipt Document Understanding](https://arxiv.org/abs/2605.22413), section 5.3.
- Parasuraman, R. and Manzey, D. H. (2010). [Complacency and Bias in Human Use of Automation](https://doi.org/10.1177/0018720810376055). Human Factors.
- FBI Internet Crime Complaint Center. [2025 IC3 Annual Report](https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf).
- Ming, Y., Qu, H. and Bertini, E. (2019). [RuleMatrix: Visualizing and Understanding Classifiers with Rules](https://doi.org/10.1109/TVCG.2018.2864812). IEEE Transactions on Visualization and Computer Graphics.
- Machado, G. M., Oliveira, M. M. and Fernandes, L. A. F. (2009). [A Physiologically-based Model for Simulation of Color Vision Deficiency](https://doi.org/10.1109/TVCG.2009.113). IEEE Transactions on Visualization and Computer Graphics.
- National Eye Institute. [Color Blindness](https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness).
- Python documentation. [Decimal fixed-point and floating-point arithmetic](https://docs.python.org/3/library/decimal.html).
- Project source code: [DocRuleMatrix on GitHub](https://github.com/TuWienProjects/docrulematrix).
