VERDICT: REJECT

# Review, round 1: Harbor & Pine Bakery (work/site/)

Reviewer: reviewer (QA). Inputs: `output/findings.md`, `output/fix-notes-round-1.md`, `diff -ru client-site work/site`. No earlier reviews.
Scratch test scripts: `output/scratch/check.js`, `output/scratch/states.js`, `output/scratch/iframe.js` (Playwright, real key presses).

## Tool results

| Check | Result |
|-------|--------|
| `node tools/audit.js work/site` (3 pages x desktop+mobile, initial state) | WCAG A/AA violations: 0, best-practice: 0 |
| axe on interactive states (`states.js`): order form errors, order success, allergen dialog open, slide 2 paused, mobile nav open | 0 violations in each |
| axe on menu during the 1.2 s "Added!" state (`states.js`) | 1: `label-content-name-mismatch` on the clicked `.add-btn` (see notes; not a REJECT item) |
| `node tools/smoke.js work/site` | 10/10 pass |
| `keyboard-walk.js` index/menu/order, desktop and `--mobile` | "Clickable but never reached by Tab (0)" on all 6 runs; `focus-indicator=NO` only on index `iframe` (stop 17 desktop, 14 mobile) and the 4th native date sub-field on order.html |

## Results by finding

| ID | Sev. | Result | Evidence |
|----|------|--------|----------|
| A-01 | Critical | Verified | menu.html: 6 `<button type="button" class="add-btn" data-name data-price>`. keyboard-walk desktop+mobile: all 6 in Tab order, named "Add to order: <product>". check.js: Enter on first button -> `#cart-count` 1, `#status` "Country sourdough added to order, 1 item in total". |
| A-02 | Critical | Verified | order.html: native `<select id="pickup_time" name="pickup_time">` with `<label for>`, placeholder option `value=""`. keyboard-walk: `select#pickup_time name="Pickup time *(required)"`. Smoke S7 passes with 10:00 AM. Old dropdown JS/CSS removed (diff). |
| A-03 | Critical | Verified | order.html: labels with `for` for name, email, phone, pickup_date, pickup_time, location; `autocomplete` name/email/tel; `aria-required`. menu search and newsletter have sr-only labels. keyboard-walk names: "Full name *(required)", "Email *(required)", "Search the menu", "Your email address", "Pickup location". axe `label`/`select-name`: 0. |
| A-04 | Serious | Verified | check.js on menu.html: Enter on 3rd "Allergens" -> dialog shown, focus on `button.close "Close"`, title "Dark harbor rye — allergens", correct text; Tab and Shift+Tab stay on Close (only focusable, trapped); Esc closes and focus returns to "Allergens for Dark harbor rye"; Space to open, Enter on Close also closes and returns focus; same on 375 px. Markup: `role="dialog" aria-modal="true" aria-labelledby="allergen-title"`, close is `<button aria-label="Close">`. JS: site.js `modalKey` (Esc/Tab) and `closeModal` (focus return). |
| A-05 | Serious | Verified | Buttons in `role="group" aria-label="Filter menu"`. check.js: Space on "Pastries" -> aria-pressed All=false, Breads=false, Pastries=true; `#status` "3 items shown". site.js click handler sets `aria-pressed` on every tab. |
| A-06 | Serious | Verified | check.js: empty submit -> focus to `#name`; every required field `aria-invalid="true"` and `aria-describedby` resolves to "Error: enter your full name." etc.; error summary shown with `role="alert"` and 5 linked items. "a@b" -> focus to email, "Error: enter an email address like name@example.com." Valid submit -> success shown, summary hidden, 0 `[aria-invalid]` left. Red border kept as extra cue only. |
| A-07 | Serious | Verified (code + DOM); needs screen-reader check | `#status` `role="status" aria-live="polite"` on all pages; texts checked in check.js for add-to-order, filter ("3 items shown") and search ("No items match"). `.nl-msg` has `role="status"` and gets "Subscribed!". Cart link name "Order: 0 items". `#order-success` has `role="status"` but its text is static and only `display` changes (see note N2). |
| A-08 | Serious | Partly fixed | `*:focus{outline:none}` removed, `:focus-visible` 3px green outline added; keyboard-walk shows indicator on every stop except the home-page map iframe. iframe.js: after Tab from the Facebook link, `document.activeElement` is the IFRAME, `iframe.matches(':focus')` false, `:focus-visible` false, outline `none`. So a keyboard user lands on an invisible stop. See **R1**. Native date sub-field (order.html) is browser-drawn: accepted. |
| A-09 | Serious | Verified | Pause button: Enter -> text "Play", label "Play slideshow"; after pausing and moving focus out, no rotation in 4.5 s. Hover pause: no rotation in 4.5 s. `reducedMotion: 'reduce'` context: toggle starts as "Play", no rotation. Arrows are named buttons; Space on Next changes slide. Inactive slides `aria-hidden="true"` + `visibility:hidden`, `aria-hidden` moved in `show()`. Region has `aria-roledescription="carousel"`, slides "n of 3". |
| A-10 | Serious | Verified | check.js at 375 px: Enter on burger -> `aria-expanded="true"`, `.nav.open` display block; Esc -> `false`, focus on burger. `aria-label="Menu"`, `aria-controls="site-nav"` (nav has that id). axe `button-name`: 0. |
| A-11 | Serious | Verified (alt choices accepted) | Logo `alt="Harbor & Pine Bakery"` (matches logo text; aria snapshot: `link "Harbor & Pine Bakery"`). Hero/product/card images `alt=""`: I read the SVG sources: they are plain coloured ellipses with no information beyond the adjacent caption or product name, so decorative is correct. Bag icon `alt=""` with link named by text. Client note: if real photos replace the placeholders, they should be described. |
| A-12 | Serious | Verified | Social links "Instagram"/"Facebook", SVGs `aria-hidden focusable=false`; "Read more about <name>" (visible "Read more" is contained in the name); cart "Order: N items". "Click here" `href="#"` link removed, text kept. Client must supply a privacy page (report item). keyboard-walk prints logo link `name=""`, but Playwright aria snapshot shows `link "Harbor & Pine Bakery"` from the img alt: tool limitation, not a defect. |
| A-13 | Serious | Verified | axe `color-contrast` 0 at both viewports and in error, success, modal, filter-active and nav-open states. Brand green/gold kept (gold buttons now green text on gold). Carousel caption now on rgba(0,0,0,.65) backing. |
| A-14 | Serious | Verified | All 3 pages: `content="width=device-width, initial-scale=1"`; axe `meta-viewport` 0. |
| A-15 | Moderate | Verified | `header`, `nav aria-label="Main"`, `main#main`, `footer` on all pages; skip link is first Tab stop, check.js: Enter on it then Tab lands on `#name` (inside main). Home `h1` + `h2`/`h3`; menu `h1` + product `h2`; order "Your order" `h2`. |
| A-16 | Moderate | Verified | index.html `<html lang="en">`. |
| A-17 | Moderate | Verified | No `tabindex="1"`; keyboard-walk menu: search is stop 7, after header/nav. Only `tabindex="-1"` used (error summary, success). |
| A-18 | Moderate | Verified | `aria-current="page"` on current link on all 3 pages plus underline in CSS; filter state via `aria-pressed`. |
| A-19 | Moderate | Verified | iframe `title="Map: 14 Wharf Street, Port Alder"`; keyboard-walk name matches; address also in footer text. |

## Fake-fix and regression check
- No `role="button"` on non-buttons; all new controls are native `<button>`s with handlers. No `tabindex` > 0. No `aria-hidden` on content that has meaning (only decorative spans/SVGs and inactive slides). Outlines restored, not removed.
- `aria-label`s contain the visible text (Add to order, Allergens, Read more), except transiently (note N1).
- All brief hooks kept (smoke 10/10). `[data-pickup-time]` dropped as the brief allows.

## REJECT items

**R1. Invisible focus stop on the home-page map iframe (A-08, WCAG 2.4.7).**
- What is wrong: Tabbing past the Facebook link on index.html moves focus to the map iframe, and nothing on screen shows it. The fix notes call this a "native frame", but it is fixable.
- Evidence: `node tools/keyboard-walk.js work/site index.html` -> stop 17 `iframe ... focus-indicator=NO` (desktop), stop 14 (mobile). `output/scratch/iframe.js`: active element is IFRAME, `iframe.matches(':focus')` and `:focus-visible` are both false, computed outline `none`. The focus is inside the frame's document, so the site's `:focus-visible` rule never matches the iframe element.
- What the fixer must do: either take the frame out of the Tab order (`tabindex="-1"` on the iframe, since its content has nothing to interact with and the address is in the footer text), or make focus visible (for example `.site-footer iframe:focus-within { outline: 3px solid #2f4a3a; outline-offset: 2px; }` and confirm it with keyboard-walk, or a focus style inside the `srcdoc` document). Re-run keyboard-walk on index.html desktop and mobile: every stop must show `focus-indicator=yes`.

## Non-blocking notes (list in the client report / needs a human)
- N1. While an "Add to order" button shows "Added!" (1.2 s), its `aria-label` is still "Add to order: <name>", so axe flags `label-content-name-mismatch` (2.5.3) in that moment. Low impact because it is short-lived; optional fix: don't swap the visible text, or update the label too.
- N2. `#order-success` is a `role="status"` region whose text is always present; only `display` changes and focus stays on "Place order". Some screen readers may not announce a live region that is shown rather than changed, and a second order in the same visit would change nothing. Must be checked with NVDA/JAWS/VoiceOver; a safer pattern is to write the text into the region (or `#status`) at submit time, or move focus to the message (it already has `tabindex="-1"`).
- N3. Cart count says "Order: 1 items" for one item (grammar only).
- N4. Not tested here: real screen-reader output, 200%/400% zoom and reflow, touch target size, caption legibility on real photos if photos replace the placeholder images, privacy-policy page (client content).
