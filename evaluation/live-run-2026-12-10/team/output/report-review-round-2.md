VERDICT: REJECT

# Client report review — round 2

## Checklist

- [x] **Numbers traced.** The values and WCAG criterion numbers match the sources in the ledger below. The 73 and 39 results are now described as flagged spots that can repeat across elements or screen sizes (`client-report.md:5,41`; `findings.md:3`). Round 1 P2 is resolved.
- [ ] **Claims match the tested behavior.** The report now limits screen-reader claims to markup and explicitly leaves actual screen-reader use, zoom, and devices for human testing (`client-report.md:13,25,27,48-49`; `review-round-2.md:22,47`). However, line 12 says the “cursor moves”; the code calls `.focus()` on the first invalid field (`work/site/js/site.js:120,134,140`), and the approved review observed focus there (`review-round-2.md:13`). Round 1 P1 remains open in this sentence.
- [x] **Critical and Serious coverage.** All 13 findings from `findings.md:7-19` appear in plain words: A-01–A-03 at `client-report.md:10-12`; A-04 at line 30; A-05–A-06 at lines 17,16; A-07–A-09 at lines 21-23; A-10–A-11 at line 37; A-12 at line 13; A-13 at line 27.
- [x] **Human follow-up.** `client-report.md:48-52` covers real screen-reader use, 200–400% zoom, physical devices, slideshow caption contrast, brand judgement, and new content. The untested checks agree with `review-round-2.md:47` and `fix-notes-round-2.md:47`.
- [ ] **Required format.** The report has the five required sections (`client-report.md:3,7,39,46,54`) and five practical owner tips (lines 56-60). `wc -w output/client-report.md` returned **691**, resolving round 1 P3. The Summary at line 5 has **five** sentences; `roles/reporter.md` requires three or four.
- [x] **Forbidden claims and jargon.** `rg -ni 'compliant|certified|fully accessible|guaranteed' output/client-report.md` returned no matches. WCAG, screen readers, and alt text are explained in the report (`client-report.md:5,56`); axe-core is identified as the automated scan (line 41).

## Number and source ledger

| Number or count in the report | Source checked |
| --- | --- |
| Three / 3 pages, desktop and mobile (`client-report.md:5,41`) | `findings.md:3,5-28`; `review-round-2.md:40,42`. |
| 22 barriers (`client-report.md:5`) | The 22 finding rows A-01–A-22 in `findings.md:7-28`, each Verified in `review-round-2.md:11-32`. |
| 73 WCAG A/AA and 39 best-practice flagged spots before (`client-report.md:5,41`) | `axe-before.json`: `wcagCount=73`, `bestPracticeCount=39`; `findings.md:3` specifies element-level hits. |
| 0 of each after (`client-report.md:5,41`) | `axe-after.json`: `wcagCount=0`, `bestPracticeCount=0`; `review-round-2.md:40`. |
| “2 items” cart-link example (`client-report.md:23`) | `fix-notes-round-1.md:20,58` documents the two-item text after Add actions. |
| Second AI review, sent back once (`client-report.md:43`) | `review-round-1.md:1,43` records one rejection item; `review-round-2.md:1,36` approves its repair. |
| 10 tests passed (`client-report.md:44`) | `review-round-2.md:41` records 10/10 smoke tests. |
| 200–400% zoom still needed (`client-report.md:49`) | `review-round-2.md:47` says it was not tested. |
| `IMG_2041.jpg` example (`client-report.md:33`) | The original image text is documented in `findings.md:154`. |
| Numbered tips 1–5 (`client-report.md:56-60`) | List positions, not measured claims; `roles/reporter.md` asks for 4–5 tips. |

All 15 WCAG criterion numbers in `client-report.md:10-37` appear in the finding table: `1.1.1` (`findings.md:15,22`), `1.3.1` (10,23-24), `1.4.1` (9,12,26), `1.4.3` (16-17), `1.4.4` (19), `2.1.1` (7-8,11-12,20), `2.2.2` (21), `2.4.3` (11,25), `2.4.4` (15), `2.4.7` (13), `3.1.1` (27), `3.3.1` (9), `3.3.2` (8,10), `4.1.2` (7-8,10-12,14-15,20,28), and `4.1.3` (18). Parenthesized numbers here are lines in `findings.md`.

## Required changes

1. **P1 — Describe focus accurately.** In `client-report.md:12`, replace “the cursor moves to the first problem field” with “keyboard focus moves to the first field with a problem” (or equally plain wording). The implementation calls `.focus()` on the first invalid field (`work/site/js/site.js:120,134,140`); it does not move the mouse pointer, and a text cursor is not present for every field. This also completes round 1 P1's explicit focus correction.
2. **P2 — Make the Summary four sentences.** `client-report.md:5` has five sentences, while `roles/reporter.md` specifies three or four. Combine the before-and-after scan sentences or otherwise remove one sentence while keeping the 22-barrier count, 73/39-to-0 scan results, repeated-hit explanation, testing limit, and ordering improvement. Keep the report under about 700 words.
