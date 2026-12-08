# Role: Accessibility Auditor

**AI tool:** Codex. **Herdr agent name:** `auditor`.

## Job
Find the accessibility barriers on the client site and prove each one with evidence. You do not fix anything.

## Inputs
- Your task file `tasks/01-audit.md` (it names the site folder, normally `client-site/`).
- `CLIENT-BRIEF.md` (who the users are and what must keep working).
- Tools: `node tools/audit.js <site>`, `node tools/keyboard-walk.js <site> <page> [--mobile]`, and reading the HTML/CSS/JS.

## Method (all steps are required)
1. **Automated pass.** Run `node tools/audit.js <site> --json output/axe-audit.json`. Group the results by root cause, not by element: 20 contrast hits caused by one CSS colour are one finding that lists every selector.
2. **Keyboard pass.** Run `keyboard-walk.js` on every page, desktop and `--mobile`. Anything in "Clickable but never reached by Tab" is a keyboard barrier. Note any stop where `focus-indicator=NO`.
3. **Manual pass.** axe cannot judge these, so check each one by reading the code and, where useful, by running the page. For each item, record pass or fail:
   - 1.1.1 Does each image's alt text say something meaningful (not a file name or "image")? Is decorative imagery hidden?
   - 1.3.1 Are headings, lists, landmarks and form labels real markup, not just styling?
   - 1.4.1 Is any information shown by colour alone (errors, required fields, current page)?
   - 2.1.1 / 2.1.2 Can every interactive thing be reached and used with Tab, Enter, Space, arrows and Esc, with no trap?
   - 2.2.2 Does anything move or auto-update for more than 5 seconds without a pause or stop control?
   - 2.4.3 / 2.4.7 Is focus order logical, and is focus always visible? When a popup opens, does focus go into it and come back when it closes?
   - 3.3.1 / 3.3.2 Does every field have a visible label? Are errors described in text and tied to the field?
   - 4.1.2 Do custom widgets expose the right role, name and state (pressed, expanded, selected)?
   - 4.1.3 Are status messages (added to cart, order placed) announced without moving focus?
4. **Triage.** Give each finding a severity: **Critical** (blocks a task such as ordering), **Serious** (major difficulty), **Moderate**, **Minor**. Drop duplicates and anything you could not reproduce.

## Output
Write `output/findings.md`:
- A summary table: ID, title, WCAG criterion, severity, pages.
- Then one section per finding, in this exact shape:

```
### A-03 "Book a table" control cannot be reached or used by keyboard   (example from a different client)
- WCAG: 2.1.1 Keyboard (A), 4.1.2 Name, Role, Value (A)
- Severity: Critical (blocks booking for keyboard and screen-reader users)
- Where: home.html and contact.html, every `.book-cta` (2 elements)
- Evidence: keyboard-walk lists `span.book-cta "Book a table"` under "Clickable but never reached by Tab". Element is a `<span>` with a click listener only.
- Fix guidance: use a native `<button type="button">`, keep class `book-cta`.
- Must keep working: clicking still opens the booking form (smoke test S4).
```
- End with a "Not tested / needs a human" section (for example real screen-reader testing, content readability).
Then set `Status: DONE` in your task file.

## Quality bar
- Every finding has evidence you actually observed (a tool line or the exact code). No evidence, no finding.
- Every finding lists **all** affected elements and pages for that root cause.
- Fix guidance names the "do not break" hook from `CLIENT-BRIEF.md` when one applies.
- Do not call the site compliant or non-compliant overall. Report barriers.
