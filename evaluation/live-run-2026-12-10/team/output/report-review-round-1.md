VERDICT: REJECT

# Client report review — round 1

## Checklist

- [x] **Underlying numbers traced.** The values in the report match the source files listed below. The description of the 73 scan results needs correction (P2).
- [ ] **Claims stay within tested evidence.** Lines 5, 13, 27, 33 and 34 imply actual screen-reader or phone-zoom results that the approved review says were not tested (P1).
- [x] **Critical and Serious coverage.** All 13 appear in plain language: A-01–A-03 at `client-report.md:10-12`, A-04 at line 30, A-05–A-06 at lines 17 and 16, A-07–A-09 at lines 21–23, A-10–A-11 at line 37, A-12 at line 13, and A-13 at line 27. `findings.md:7-19` lists those severities.
- [x] **Human follow-up included.** `client-report.md:46-52` covers real screen readers, 200–400% zoom, physical devices, caption contrast, brand judgement and new content; these match `review-round-2.md:47` and `fix-notes-round-1.md:67-70`. The earlier claims still need revision (P1).
- [x] **Five required sections and owner tips.** The five `##` headings are at `client-report.md:3,7,39,46,54`; lines 56–60 contain five practical tips, as requested by `roles/reporter.md`.
- [ ] **Length.** `wc -w output/client-report.md` printed **772**; the reporter role asks for under about 700 words (P3).
- [x] **Forbidden phrases absent.** `rg -ni 'compliant|certified|fully accessible|guaranteed' output/client-report.md` returned no matches. The report explains WCAG and alt text in plain words.

## Number and source ledger

| Number or count in the report | Source checked |
| --- | --- |
| Three / 3 pages, Home–Menu–Order (`client-report.md:5,41`) | `findings.md:3,5-28`; `review-round-2.md:40` confirms the three-page desktop/mobile scan. |
| 22 barriers (`client-report.md:5`) | The 22 finding rows A-01–A-22 in `findings.md:7-28`; all 22 are Verified in `review-round-2.md:11-32`. |
| 73 WCAG A/AA and 39 best-practice results before (`client-report.md:5,41`) | `axe-before.json` fields `wcagCount=73`, `bestPracticeCount=39`; `findings.md:3` says these are **element-level hits**, not distinct barriers. |
| 0 of each after (`client-report.md:5,41`) | `axe-after.json` fields `wcagCount=0`, `bestPracticeCount=0`; confirmed in `review-round-2.md:40`. |
| “2 items” cart-name example (`client-report.md:23`) | `fix-notes-round-1.md:20,58` records the two-item text after Add actions. |
| One send-back and second review (`client-report.md:43`) | `review-round-1.md:1,43` has one R1 rejection; `review-round-2.md:1,36` approves its repair. |
| 10 site tests (`client-report.md:44`) | `review-round-2.md:41` records 10/10 passed. |
| 200–400% zoom still needed (`client-report.md:49`) | `review-round-2.md:47` explicitly says it was not tested. |
| `IMG_2041.jpg` filename example (`client-report.md:33`) | Original hero alt text is documented in `findings.md:154`. |
| Numbered tips 1–5 (`client-report.md:56-60`) | These are list positions, not measured claims; `roles/reporter.md` requests 4–5 owner tips. |

The 15 WCAG criterion numbers printed in the report all occur in the findings table: `1.1.1` (`findings.md:15,22`), `1.3.1` (10, 23–24), `1.4.1` (9, 12, 26), `1.4.3` (16–17), `1.4.4` (19), `2.1.1` (7–8, 11–12, 20), `2.2.2` (21), `2.4.3` (11, 25), `2.4.4` (15), `2.4.7` (13), `3.1.1` (27), `3.3.1` (9), `3.3.2` (8, 10), `4.1.2` (7–8, 10–12, 14–15, 20, 28), and `4.1.3` (18). The numbers in parentheses are line numbers in `findings.md`.

## Required changes

1. **P1 — Bound screen-reader and zoom claims to the tests performed.** `client-report.md:5` says the team checked zoom and that screen-reader users can place an order; line 13 says screen readers now announce results; lines 33–34 describe what they read or pronounce; line 27 says people can now zoom on phones. `review-round-2.md:22,47` says no real screen-reader speech, 200–400% zoom or physical phone test was performed. Reword these as verified code and keyboard changes: labelled controls and status regions were added, and the phone-zoom restriction was removed. Say real screen-reader task completion, announcements and zoom/reflow still need human checks. At line 12, say focus moves to the **first** invalid field, which is what `review-round-2.md:13` observed.
2. **P2 — Name the scan's counting unit accurately.** `client-report.md:5,41` calls the 73 before results “problems,” while `findings.md:3` identifies 73 WCAG A/AA and 39 best-practice **element-level hits** from desktop and mobile scans, grouped into 22 barriers. Keep the correct numbers, but explain in plain words that a single barrier can be flagged on several elements or screen sizes. Avoid presenting 73 as 73 separate barriers.
3. **P3 — Shorten the report to the requested length.** `wc -w output/client-report.md` returned 772 words; `roles/reporter.md` asks for under about 700. Cut roughly 75 words while retaining all five sections, the 13 Critical/Serious topics, the human follow-up and the practical tips.
