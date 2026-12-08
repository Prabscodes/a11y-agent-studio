VERDICT: APPROVE

# Report review, round 2: `output/client-report.md`

Reviewer: reviewer (QA). Sources: `output/findings.md`, `output/fix-notes-round-1.md`, `output/fix-notes-round-2.md`, `output/review-round-1.md` (REJECT), `output/review-round-2.md` (APPROVE), `output/axe-before.json`, `output/axe-after.json`, `output/report-review-round-1.md`, `roles/reporter.md`, `CLIENT-BRIEF.md`. I did not edit the report.

## 0. Round-1 P items

| Item | Result | Evidence |
|---|---|---|
| P1 Cut to about 700 words | Resolved | `wc -w output/client-report.md` -> 697 (was 791) |
| P2 No screen-reader behaviour stated as fact | Resolved | Ordering bullet 1 now "built for screen readers to announce"; bullet 2 now "works with the keyboard" (screen-reader claim dropped); bullet 5 "set up to be announced by screen readers (not yet tested with a real one)" |
| P3 Add "Added!" open item | Resolved | "What still needs a person", bullet 2 ("Small known issue: ... 'Added!' while a screen reader still calls it 'Add to order'"), matches `review-round-2.md` N1 and `fix-notes-round-2.md` N1 "Not fixed" |
| P4 Replace "cursor outline" | Resolved | Navigation bullet 4: "The outline showing keyboard users which link or button they are on is back [2.4.7]" |

## 1. Numbers (all traced)

| Number in report | Where | Source | Match |
|---|---|---|---|
| 3 pages (home, menu, order) | Summary, How we checked | `findings.md` scope; `CLIENT-BRIEF.md` | Yes |
| 19 barriers found and fixed | Summary | `findings.md` line 29 "19 findings: 3 Critical, 11 Serious, 5 Moderate, 0 Minor"; `review-round-2.md` all 19 Verified | Yes |
| 73 WCAG problems before | Summary, How we checked | `axe-before.json` `"wcagCount": 73` | Yes |
| 39 best-practice issues before | Summary, How we checked | `axe-before.json` `"bestPracticeCount": 39` | Yes |
| 0 and 0 after | Summary, How we checked | `axe-after.json` `"wcagCount": 0`, `"bestPracticeCount": 0`; `review-round-2.md` tool table | Yes |
| 10 of 10 "site still works" tests | How we checked | `review-round-2.md` "`node tools/smoke.js work/site` 10/10 pass"; `fix-notes-round-2.md` self-check | Yes |
| Sent back 1 time, checked 2 times | How we checked | `review-round-1.md` VERDICT: REJECT (R1 map iframe); `review-round-2.md` VERDICT: APPROVE; `tasks/04-report-round-2.md` "Number of code review rounds: 2" | Yes |
| "about a second" ("Added!" state) | What still needs a person | `review-round-2.md` N1 "1.2 s" | Yes (plain rounding) |
| 200%/400% zoom (not tested) | What still needs a person | `review-round-2.md` "Not tested: ... 200%/400% zoom and reflow" | Yes |
| WCAG criteria in brackets (1.1.1, 1.3.1, 1.4.1, 1.4.3, 1.4.4, 2.1.1, 2.2.2, 2.4.1, 2.4.3, 2.4.4, 2.4.7, 3.3.1, 3.3.2, 4.1.2, 4.1.3) | What we fixed | `findings.md` summary table (A-01..A-18) | Yes |
| 4 tips | Keeping it accessible | count in report (4-5 required) | Yes |

No invented numbers.

## 2. Claims

- [x] No "compliant", "ADA compliant", "certified", "fully accessible", "100%" (grep: none). "guarantee" appears only in "This is not a guarantee", the honest disclaimer: accepted.
- [x] States automated tools do not catch everything (Summary).
- [x] States no spoken output was tested ("We tested code and tools, not spoken output"); 4.1.3 bullet says "not yet tested with a real one".
- [x] Keyboard claims match evidence: `review-round-2.md` keyboard-walk on 3 pages, desktop and `--mobile`, "Clickable but never reached by Tab (0)"; missing indicator only on the browser's date sub-field, which the report mentions.
- [x] Allergen pop-up claims (keyboard open, focus kept inside, Esc closes, focus returns): `review-round-2.md` A-04 check.js evidence.
- [x] Slideshow (Pause button, stops on hover/focus, named arrows): `work/site/js/site.js` line 61 `focusin` stop; `review-round-2.md` A-09 (check.js, states.js hover).
- [x] Second AI review description matches `review-round-1.md` R1 (map frame invisible Tab stop) and round-2 APPROVE.
- Accepted, noted: Summary "keyboard and screen-reader users can now use the 'Add to order' buttons ... and place an order" is the headline outcome `roles/reporter.md` itself gives as its example, and the same report states screen-reader output was not tested. Not a P item.
- Accepted, noted: Colours bullet "We darkened them slightly" is loose for the gold buttons (text changed from white to dark green, `fix-notes-round-1.md` A-13), but not misleading to the owner.

## 3. Coverage

Critical and Serious findings in plain words:

| ID | Covered in report |
|---|---|
| A-01 Add to order | Ordering, bullet 1 |
| A-02 Pickup time | Ordering, bullet 2 |
| A-03 Labels | Ordering, bullet 3 |
| A-04 Allergen popup | Menu, bullet 2 |
| A-05 Filters | Menu, bullet 1 |
| A-06 Form errors | Ordering, bullet 4 |
| A-07 Status messages | Ordering, bullet 5 |
| A-08 Focus outline | Navigation, bullet 4 |
| A-09 Carousel | Home page slideshow |
| A-10 Mobile menu button | Navigation, bullet 1 |
| A-11 Images | Images |
| A-12 Link names | Navigation, bullet 3 |
| A-13 Contrast | Colours |
| A-14 Zoom | Navigation, bullet 1 ("working pinch-zoom") |

Open items from `review-round-2.md` "For the client report":

| Open item | In "What still needs a person"? |
|---|---|
| Real screen readers (NVDA, JAWS, VoiceOver, TalkBack) | Yes, bullet 1 |
| Order success announced once and clearly | Yes, bullet 1 |
| N1 "Added!" vs spoken name | Yes, bullet 2 |
| Real photos need alt text; caption legibility | Yes, bullet 3 (also covers `fix-notes-round-1.md` A-11 "client should decide") |
| 200%/400% zoom, reflow | Yes, bullet 4 |
| Touch target size | Partly ("small phones"), acceptable |
| Native date input with assistive technology | Yes, bullet 4 |
| Privacy-policy page | Yes, bullet 5 |

## 4. Format

- [x] Five sections from `roles/reporter.md`, in order: Summary, What we fixed, How we checked it, What still needs a person, Keeping it accessible.
- [x] Length: `wc -w output/client-report.md` -> 697 (under about 700).
- [x] "What we fixed" grouped by customer experience, one plain sentence each, WCAG criterion in brackets.
- [x] "How we checked it" has axe-core before/after, keyboard testing, second-AI review with send-back count, 10 smoke tests.
- [x] Jargon explained or plain: WCAG ("standard accessibility rules"), axe-core ("automated scan"), alt text ("descriptions"), screen readers named.
- Advisory (not a P item): Summary is 5 sentences (91 words) against the 3-4 asked; "assistive technology" in bullet 4 could read "screen readers and similar tools". Optional polish only.

## Required changes

None.
