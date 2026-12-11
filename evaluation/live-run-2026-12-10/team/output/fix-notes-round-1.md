# Fix notes — round 1

Fixer: Claude Code. Date: 2026-12-10. Edited only `work/site/` (`index.html`, `menu.html`, `order.html`, `css/style.css`, `js/site.js`). `client-site/` was not touched. No libraries or build steps added. Every class, ID, `name` and `data-` hook in `CLIENT-BRIEF.md` is kept. The one structural swap the brief allows: the pickup-time custom widget (`[data-pickup-time]`) is now a native `<select name="pickup_time">`.

## Status by finding

| ID | Status | Files changed | What changed |
| --- | --- | --- | --- |
| A-01 | Fixed | menu.html, js/site.js, css/style.css | All six `.add-btn` are now `<button type="button">` (keep `data-name`, `data-price`). Name is "Add to order: [product]" (hidden product text after the visible label). The "Added!" swap now changes only the visible text, so the product name stays in the button name. |
| A-02 | Fixed | order.html, js/site.js, css/style.css | Replaced the div dropdown and hidden input with a visible native `<select id="pickup_time" name="pickup_time" required>` with first option "Choose a time" (`value=""`) and a `<label for>`. Removed the dropdown script and its CSS, which nothing used any more. |
| A-03 | Fixed | order.html, js/site.js, css/style.css | Each of the five required fields has an error `<span class="error" id="[name]-error">`. On submit, invalid fields get visible text, `aria-invalid="true"` and `aria-describedby` → that text. Focus moves to the first invalid field. Missing email and badly formatted email give different messages. Errors clear when fixed. `.invalid` red border kept as an extra cue. |
| A-04 | Fixed | index.html, menu.html, order.html, css/style.css | Visible `<label for>` on: newsletter email ("Email address"), menu search ("Search the menu"), name (added `for`), email, phone, pickup time, location ("Pickup location"). Placeholders that stood in for labels removed. `required` added to the five required order inputs (form keeps `novalidate`, so the custom error text is what users see). |
| A-05 | Fixed | menu.html, js/site.js, css/style.css | Six `.allergen-link` triggers and the `.close` control are `<button>`s. Names: "Allergens: [product]" and "Close allergen information". `.modal` has `role="dialog" aria-modal="true" aria-labelledby="allergen-title"`. On open, focus moves to Close. Tab and Shift+Tab stay inside. Esc closes. Focus goes back to the trigger that opened it. `#allergen-modal` and `.show` behaviour unchanged. |
| A-06 | Fixed | menu.html, js/site.js, css/style.css | Filters are `<button>`s with `aria-pressed`, in a `role="group"` labelled "Show category". Script updates `aria-pressed`. Non-colour cue for the selected filter: checkmark prefix (hidden from screen readers via CSS `content: … / ""`), bold text and a gold border. |
| A-07 | Fixed | css/style.css, js/site.js | Removed `*:focus { outline: none; }`. Added a 3px dark-green outline on `:focus-visible`, form fields and the map frame (white ring plus dark-green halo inside the carousel). Two cases needed extra work: the date field's built-in calendar button (covered by `input:focus-within`) and the map iframe (CSS cannot see focus inside a frame, so a small script adds a `has-focus` class while the frame holds focus). |
| A-08 | Fixed | all 3 pages, js/site.js | `.burger` has `type="button"`, `aria-label="Menu"`, `aria-controls="site-nav"`. Script sets `aria-expanded` to match `.nav.open` each time it toggles. |
| A-09 | Fixed | all 3 pages | Logo image `alt="Harbor & Pine Bakery home"`. Cart link: bag image `alt=""` plus hidden text, so the name is "Your order, [n] items". `#cart-count` still shows only the number. Social links have `aria-label` "Instagram" / "Facebook". Their SVGs are `aria-hidden`. |
| A-10 | Fixed | css/style.css | New colours (my contrast calculation, WCAG formula): `.nav a.current` #7a5a22 (6.34:1 on white), `.tagline` and `.muted` #6b6458 (5.85 on white, 5.48 on the page background), `.price` #7a5a22 (6.34), `.allergen-link` #5f5f5f (6.39), inactive filter text #4a4a4a on #efe6d6 (7.16), footer text #655d50 on #f6efe4 (5.68). axe reports no remaining `color-contrast` issues. |
| A-11 | Fixed | css/style.css | `.btn` and `.add-btn` text changed from white to brand green #2f4a3a on the same gold #e8c27a (5.75:1). Hover gold #d9ad5c with the same green is 4.66:1. Gold background unchanged. |
| A-12 | Fixed | menu.html, index.html, order.html, js/site.js | Menu: new hidden `#cart-status` (`role="status"`) says e.g. "Butter croissant added. Your order has 2 items." after each add. Newsletter `.nl-msg` has `role="status"`. `#order-success` sits inside a permanent `role="status"` wrapper. The cart link name includes the count (see A-09). Focus is not moved for any of these. |
| A-13 | Fixed | all 3 pages | Viewport is now `width=device-width, initial-scale=1` (removed `maximum-scale=1, user-scalable=no`). |
| A-14 | Fixed | index.html, css/style.css | `.prev` / `.next` are `<button>`s named "Previous slide" / "Next slide". Button default border/padding reset so they look as before. |
| A-15 | Fixed | index.html, js/site.js, css/style.css | New "Pause slideshow" / "Play slideshow" button inside the carousel. Rotation also stops while keyboard focus is inside the carousel, and starts paused if the user's system asks for reduced motion. |
| A-16 | Fixed | index.html, menu.html | Hero images `alt=""` (the visible caption already says what each slide shows). All nine card images `alt=""` (the heading next to each already names the product). |
| A-17 | Fixed | all 3 pages | `<header class="site-header">`, `<nav class="nav" id="site-nav" aria-label="Main">`, one `<main>` per page, `<footer class="site-footer">`. Home carousel is a `<section aria-label="Featured bakes">` inside `<main>`. All original classes kept. The allergen dialog stays outside `<main>`. |
| A-18 | Fixed | all 3 pages, css/style.css | Home: hero title is `<h1 class="hero-title">` (kept normal weight), sections are `<h2>`, cards `<h3>`. Menu: product names `<h2>` (directly under the `<h1>`). Order: "Your order" `<h2>`. CSS keeps the old sizes (`.card h2, .card h3`, `.wrap > h2 { font-size: 1.17em }`). |
| A-19 | Fixed | menu.html | Removed `tabindex="1"` from `.search`. It is now stop 6 on desktop, after the header links. |
| A-20 | Fixed | all 3 pages, css/style.css | Current link has `aria-current="page"` and an underline (2px, offset 4px) as well as the darker gold colour. |
| A-21 | Fixed | index.html | `<html lang="en">`. |
| A-22 | Fixed | index.html | Iframe `title="Map and address for Harbor & Pine Bakery"`. |

### Small extra changes (same causes as listed findings, not listed elements)
- `#cart-count` badge text: white → #2f4a3a on gold (same white-on-gold cause as A-11).
- `.success` text #5f8f6f → #2f5a3f (6.87:1 on #e6f2ea). It was hidden during the audit, so axe could not check it.
- `.req` asterisk #e05a47 → #b3261e (6.54:1 on white). Error text uses the same red.
- `.modal .close` glyph #999 → #595959 (7.00:1).

## How I checked

**Smoke (final run):**
```
PASS S1 … PASS S10
10/10 normal-use tests pass
```

**Audit (final run), `node tools/audit.js work/site`:**
```
axe scan of work/site (3 pages x desktop+mobile)
WCAG A/AA violations: 0   best-practice issues: 0
```
(Before: 73 WCAG A/AA and 39 best-practice element hits, per `output/findings.md`.)

**Keyboard walks:** `node tools/keyboard-walk.js work/site <page> [--mobile]` on all 3 pages × 2 widths. Every page: 0 stops with `focus-indicator=NO`, and "Clickable but never reached by Tab (0)". In those walks, all six add buttons, all six allergen buttons, the three filters, both carousel arrows, the pause button, the burger (mobile), the pickup-time select and the location select are Tab stops with `focus-indicator=yes`.

One helper limitation: the walk shows the logo link's name as `""`, because the helper does not read the alt text of an image inside a link. Playwright's accessibility snapshot gives the real name: `link "Harbor & Pine Bakery home"`. axe `link-name` also passes.

**Browser behaviour check** (a Playwright script in my scratch folder, not part of the deliverable). Results:
- A-01: Enter on the first add button → count 1. Space on the fourth → count 2. `#cart-status` read "Butter croissant added. Your order has 2 items." The label returned to "Add to order" after 1.2 s.
- A-06: Enter on "Breads" → `bread=true`, others `false`, 3 products visible.
- A-05: Enter on the rye "Allergens" → focus on Close, title "Dark harbor rye — allergens". Tab and Shift+Tab stayed on Close. Esc closed it and focus went back to the rye Allergens button.
- A-08: at 375px, Enter on the burger → `aria-expanded="true"` and nav visible. Enter again → `"false"`.
- A-14/A-15: Enter on Next → slide 0→1. Enter on Previous → back to 0. Focus inside the carousel for 4.5 s → no change. Pause → label "Play slideshow", no change in 4.5 s with focus outside. Play → advanced.
- A-03: empty submit → focus on Full name. Five errors, each linked by `aria-describedby`. "dana" as email → "Please enter a valid email address, like name@example.com.", and the fixed name field lost `aria-invalid`.
- A-02/A-12: ArrowDown twice on the pickup select → "10:00 AM". The valid order showed `#order-success` inside the `role="status"` region, with no `aria-invalid` left.

## Not verified / for the reviewer and a human tester
- No real screen reader was used. Whether NVDA/JAWS/VoiceOver actually speak the `role="status"` messages has not been heard. That includes `#order-success`, which goes from hidden to shown inside the live region; some screen-reader and browser combinations handle that less reliably than a text change.
- White carousel captions over the slide images were not contrast-checked (axe cannot measure text over images). Unchanged from the original.
- Zoom/reflow at 200–400% and real mobile devices were not tested.
- The new colours were picked by contrast ratio; whether they still feel "on brand" is the client's call.
