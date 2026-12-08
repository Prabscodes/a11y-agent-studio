VERDICT: REJECT

# Report review, round 1: `output/client-report.md`

Reviewer: reviewer (QA). Sources: `output/findings.md`, `output/fix-notes-round-1.md`, `output/fix-notes-round-2.md`, `output/review-round-1.md`, `output/review-round-2.md` (VERDICT: APPROVE), `output/axe-before.json`, `output/axe-after.json`, `roles/reporter.md`, `CLIENT-BRIEF.md`. No earlier report reviews. I did not edit the report.

## 1. Numbers (all traced)

| Number in report | Where in report | Source | Match |
|---|---|---|---|
| 3 pages (home, menu, order) | Summary, How we checked, closing line | `findings.md` scope (index/menu/order); `CLIENT-BRIEF.md` | Yes |
| 19 barriers | Summary, How we checked | `findings.md` "19 findings: 3 Critical, 11 Serious, 5 Moderate, 0 Minor" | Yes |
| 73 rule (WCAG) problems before | Summary, How we checked | `axe-before.json` `"wcagCount": 73` | Yes |
| 39 best-practice issues before | Summary, How we checked | `axe-before.json` `"bestPracticeCount": 39` | Yes |
| 0 and 0 after | Summary, How we checked | `axe-after.json` `"wcagCount": 0`, `"bestPracticeCount": 0`; `review-round-2.md` tool table | Yes |
| 10 of 10 "site still works" tests | How we checked | `review-round-2.md` "`node tools/smoke.js work/site` 10/10 pass" | Yes |
| Sent back 1 time, checked 2 times | How we checked | `review-round-1.md` VERDICT: REJECT (R1, map iframe); `review-round-2.md` VERDICT: APPROVE | Yes |
| 200%/400% zoom (untested) | What still needs a person | `findings.md` "Not tested", `review-round-2.md` "Not tested" | Yes |
| WCAG criteria in brackets (1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.4, 2.1.1, 2.2.2, 2.4.1, 2.4.3, 2.4.4, 2.4.7, 3.3.1, 3.3.2, 4.1.2, 4.1.3) | What we fixed | `findings.md` summary table, per finding | Yes |

No invented numbers found.

## 2. Claims

- [x] No "compliant", "ADA compliant", "certified", "fully accessible", "100% accessible" (grep: none). "guarantee" appears only as "This is not a guarantee", which is the honest disclaimer: accepted.
- [x] States that automated tools do not catch everything (Summary and How we checked).
- [x] Says no real screen-reader testing happened ("We tested code and tools, not actual spoken output").
- [ ] Outcome claims about screen readers stated as fact. "are announced by screen readers" (Ordering, bullet 1), "works with keyboard and screen reader" (bullet 2), and "are now announced to screen readers [4.1.3]" (bullet 5) describe spoken output that was never checked. `review-round-1.md` and `review-round-2.md` both mark A-07 "Verified (code + DOM); needs screen-reader check". See **P2**.
- [x] Keyboard claims match evidence: `review-round-2.md` keyboard-walk desktop and `--mobile`, "Clickable but never reached by Tab (0)", focus indicator missing only on the browser's date sub-field (report says so).
- [x] Slideshow "stops when you hover over it or tab into it": `work/site/js/site.js` lines 59-62 (`mouseenter`/`focusin` stop); hover and pause verified in `review-round-1.md`/`review-round-2.md`.

## 3. Coverage

Critical and Serious findings in plain words:

| ID | Covered in report |
|---|---|
| A-01 Add to order | Ordering, bullet 1 |
| A-02 Pickup time | Ordering, bullet 2 |
| A-03 Labels | Ordering, bullet 3 (search and newsletter labels not named, acceptable) |
| A-04 Allergen popup | Menu, bullet 2 |
| A-05 Filters | Menu, bullet 1 |
| A-06 Form errors | Ordering, bullet 4 |
| A-07 Status messages | Ordering, bullet 5 |
| A-08 Focus outline | Navigation, bullet 4 |
| A-09 Carousel | Home page slideshow |
| A-10 Mobile menu button | Navigation, bullet 1 ("a named mobile menu button") |
| A-11 Images | Images |
| A-12 Link names | Navigation, bullet 3 |
| A-13 Contrast | Colours |
| A-14 Zoom | Navigation, bullet 1 ("working pinch-zoom") |

Items the code review left open (`review-round-2.md` "For the client report"):

| Open item | In "What still needs a person"? |
|---|---|
| Real screen readers (NVDA, JAWS, VoiceOver, TalkBack) | Yes |
| Order success announced once and clearly | Yes |
| 200%/400% zoom, reflow | Yes |
| Touch target size | Partly ("small phones"), acceptable |
| Real photos need alt text; caption legibility | Yes |
| Native date input with assistive technology | Yes |
| Privacy-policy page | Yes |
| N1: "Added!" text briefly differs from the button's spoken name (axe 2.5.3 during 1.2 s), left unfixed | **No**. See **P3** |

## 4. Format

- [x] Five sections from `roles/reporter.md`, in order: Summary, What we fixed, How we checked it, What still needs a person, Keeping it accessible.
- [x] Summary is within scope (what was checked, before/after numbers, most important change), though at 6 sentences it is over the 3-4 asked; trimming it helps P1.
- [x] "What we fixed" grouped by customer experience with WCAG criteria in brackets.
- [x] "Keeping it accessible" has 4 tips (4-5 required).
- [ ] Length: `wc -w output/client-report.md` = **791** words, over the "about 700" limit by about 13%. See **P1**.
- [ ] Jargon/accuracy: "The cursor outline that shows where you are on the page" (Navigation, bullet 4). The fix (A-08) is the keyboard focus outline; "cursor" means the mouse pointer to most owners, so this is misleading. See **P4**. Other terms (WCAG, axe-core, alt text, screen reader) are explained or plain enough.

## Required changes

**P1. Cut the report to about 700 words or fewer.**
- Evidence: `wc -w output/client-report.md` -> 791.
- What to change: tighten without losing content, for example shorten the Summary to 3-4 sentences, merge the closing "We found and fixed 19 barriers..." paragraph with the Summary disclaimer (it repeats it), and trim the list of smoke-test areas. Re-run `wc -w` and state the count is about 700 or below.

**P2. Do not state screen-reader behaviour as fact.**
- Evidence: Ordering bullets 1, 2 and 5 ("announced by screen readers", "works with ... screen reader", "now announced to screen readers"); the reviews mark A-07 "needs screen-reader check" and the report itself says no spoken output was tested.
- What to change: reword to what was done, for example "are now set up to be announced by screen readers (not yet tested with a real screen reader)" or "are now built so screen readers can announce them". Keep the "Test with real screen-reader users" item.

**P3. Add the open "Added!" item to "What still needs a person".**
- Evidence: `review-round-2.md` "For the client report", N1: for 1.2 s after pressing "Add to order" the visible text "Added!" differs from the button's spoken name; not fixed (fixer's choice).
- What to change: one plain sentence, e.g. "For about a second after you press 'Add to order', the button shows 'Added!' while a screen reader still calls it 'Add to order'. Small, but worth fixing when the site is next updated."

**P4. Replace "cursor outline" with an accurate plain term.**
- Evidence: Navigation bullet 4 vs `findings.md` A-08 (keyboard focus indicator, 2.4.7).
- What to change: e.g. "The outline that shows keyboard users which link or button they are on is back [2.4.7]."
