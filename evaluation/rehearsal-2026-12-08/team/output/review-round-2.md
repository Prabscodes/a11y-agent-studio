VERDICT: APPROVE

# Review, round 2: Harbor & Pine Bakery (work/site/)

Reviewer: reviewer (QA). Inputs: `output/findings.md`, `output/fix-notes-round-2.md`, `output/review-round-1.md`, `diff -ru client-site work/site`, current files in `work/site/`.
Scratch scripts (Playwright, real key presses): `output/scratch/check.js`, `states.js`, `iframe.js` (from round 1, re-run against the round-2 site) and new `output/scratch/round2.js`.

## Tool results

| Check | Result |
|-------|--------|
| `node tools/audit.js work/site` (3 pages x desktop+mobile) | WCAG A/AA violations: 0, best-practice issues: 0 |
| axe on interactive states (`states.js`): order errors, order success, allergen dialog open, slide 2 paused, mobile nav open | 0 violations in each |
| axe during the 1.2 s "Added!" state (`states.js`) | 1: `label-content-name-mismatch` on the clicked `.add-btn` (short-lived, same as round-1 note N1; not a REJECT item, listed for the client report) |
| `node tools/smoke.js work/site` | 10/10 pass |
| `keyboard-walk.js` index/menu/order, desktop and `--mobile` (6 runs) | "Clickable but never reached by Tab (0)" in all 6. `focus-indicator=NO` only on the 4th internal sub-field of the native date input on order.html (browser-drawn control; accepted in round 1). The index.html iframe stop is gone. |

## Previous round: REJECT items

| Item | Result | Evidence |
|------|--------|----------|
| R1 Invisible focus stop on home-page map iframe (A-08) | Resolved | index.html: `<iframe tabindex="-1" title="Map: 14 Wharf Street, Port Alder" ...>`. keyboard-walk index.html desktop: stop 16 Facebook, then 17 "focus left the page"; mobile: stop 13 Facebook, then 14 "focus left the page". `iframe.js`: after Tab from Facebook, `document.activeElement` is BODY (was IFRAME in round 1). The frame has no interactive content and the address is in footer text, so removing it from the Tab order loses nothing. Title kept (axe `frame-title` 0). |

Optional round-1 notes: N2 fixed: `round2.js` shows `#status` = "Thanks, your order has been placed." after a keyboard (Enter) submit, cleared then re-written on a second submit, so a repeat order is announced too; `#order-success` still shown and contains "Thanks" (smoke S7). N3 fixed: cart link name "Order, items: 1" (aria snapshot; keyboard-walk "Order, items: 0"); visible "0"/"1" is contained in the name. N1 not fixed (fixer's choice, non-blocking).

## Results by finding

| ID | Sev. | Result | Evidence (round 2 re-run) |
|----|------|--------|----------|
| A-01 | Critical | Verified | menu.html 6 `<button type="button" class="add-btn" data-name data-price>`; keyboard-walk desktop+mobile: all 6 reached, names "Add to order: <product>". check.js: activate first -> `#cart-count` 1, `#status` "Country sourdough added to order, 1 item in total". |
| A-02 | Critical | Verified | order.html native `<select id="pickup_time" name="pickup_time">` with `<label for>`; keyboard-walk stop `select#pickup_time name="Pickup time *(required)"`; smoke S7 passes. |
| A-03 | Critical | Verified | Labels with `for` on name/email/phone/pickup_date/pickup_time/location/notes, sr-only labels for search and newsletter; `autocomplete`; `aria-required`. keyboard-walk names all present; axe `label`/`select-name` 0. |
| A-04 | Serious | Verified | check.js: Enter on "Allergens for Dark harbor rye" -> dialog shown, focus on Close, correct title/text; Tab and Shift+Tab stay inside; Esc and Enter on Close both close and return focus to the trigger; same at 375 px. site.js `modalKey`/`closeModal`. `role="dialog" aria-modal="true" aria-labelledby="allergen-title"`. |
| A-05 | Serious | Verified | check.js: Pastries -> aria-pressed All=false, Breads=false, Pastries=true; `#status` "3 items shown". site.js sets `aria-pressed` on every tab in the click handler. |
| A-06 | Serious | Verified | check.js: empty submit -> focus to `#name`; all 5 required fields `aria-invalid="true"` with `aria-describedby` resolving to "Error: ..." text; summary `role="alert"` with 5 links. Bad email -> focus to email, "Error: enter an email address like name@example.com.". Valid submit -> 0 `[aria-invalid]`, summary hidden. |
| A-07 | Serious | Verified (code + DOM); needs screen-reader check | `#status` polite region on all pages; add, filter, search ("No items match"), order success (new in round 2) all written to it; `.nl-msg` `role="status"` gets "Subscribed!". |
| A-08 | Serious | Verified | `*:focus{outline:none}` gone; `:focus-visible` 3px outline (style.css lines 6-7). keyboard-walk: indicator on every stop on all pages except the browser-drawn date sub-field. Iframe stop removed (R1). |
| A-09 | Serious | Verified | check.js: Pause via Enter -> "Play"/"Play slideshow"; no rotation in 4.5 s while paused with focus outside; Space on Next changes slide; inactive slides `aria-hidden="true"` + hidden. states.js: hover pause holds; reduced-motion starts paused. |
| A-10 | Serious | Verified | check.js at 375 px: Enter on burger -> `aria-expanded="true"`, nav shown; Esc -> `false`, focus back on burger. `aria-label="Menu"`, `aria-controls="site-nav"`. |
| A-11 | Serious | Verified (alt choices accepted) | Logo alt "Harbor & Pine Bakery" (aria snapshot `link "Harbor & Pine Bakery"`); placeholder SVG hero/product/card images and bag icon `alt=""` (decorative next to captions/names). |
| A-12 | Serious | Verified | Social links named, SVGs `aria-hidden focusable=false`; "Read more about <name>"; cart "Order, items: N"; dead "Click here" link removed (client must supply privacy page). keyboard-walk logo `name=""` is a tool limitation (aria snapshot shows the name). |
| A-13 | Serious | Verified | axe `color-contrast` 0 at both viewports and in all tested states. CSS unchanged since round 1. |
| A-14 | Serious | Verified | `content="width=device-width, initial-scale=1"` on all 3 pages; axe `meta-viewport` 0. |
| A-15 | Moderate | Verified | header/nav "Main"/main#main/footer on all pages; skip link first stop; check.js: skip then Tab -> `#name`. Heading levels h1>h2>h3. |
| A-16 | Moderate | Verified | index.html `<html lang="en">`. |
| A-17 | Moderate | Verified | No positive tabindex anywhere (grep of diff: only `-1` on iframe, error summary, success). Search is stop 7 on menu desktop. |
| A-18 | Moderate | Verified | `aria-current="page"` + underline on the current link on all pages; filter state via `aria-pressed`. |
| A-19 | Moderate | Verified | iframe `title="Map: 14 Wharf Street, Port Alder"`; address also in footer text. |

## Fake-fix and regression check
- Round-2 diff is limited to: `tabindex="-1"` on the map iframe, one `announce(...)` line on order success in site.js, cart sr-only text "Order, items: ". No new ARIA without behaviour, no `role="button"`, no `tabindex` > 0, no `outline:none`, `aria-hidden` only on decorative spans/SVGs/asterisks and inactive slides.
- `tabindex="-1"` on the iframe is not hiding content: the frame is non-interactive, still in the accessibility tree with its title, and its text is duplicated in the footer.
- All brief hooks intact (smoke 10/10).

## REJECT items
None.

## For the client report (open, non-blocking, or needs a human)
- N1. "Added!" visible text briefly differs from the button's accessible name (1.2 s, axe 2.5.3 in that moment). Low impact; optional fix.
- On a successful order both `#order-success` (`role="status"`, shown) and `#status` may announce; check with real screen readers that it is announced once and clearly, not twice or not at all.
- Not tested: real screen readers (NVDA, JAWS, VoiceOver, TalkBack), 200%/400% zoom and reflow, touch target size, caption legibility if real photos replace the placeholder images (and real photos would then need descriptive alt text), native date input with assistive technology.
- Client content: a privacy-policy page is needed; the old link pointed to `#` and was removed.
