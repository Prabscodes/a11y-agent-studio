# Accessibility findings: Harbor & Pine Bakery (client-site/)

Scope: index.html, menu.html, order.html, css/style.css, js/site.js. Methods run: `node tools/audit.js client-site --json output/axe-audit.json`; `keyboard-walk.js` on all three pages, desktop and `--mobile`; manual code review against the checklist in roles/auditor.md. This report lists barriers found. It does not rate the site as compliant or non-compliant overall.

## Summary

| ID | Title | WCAG | Severity | Pages |
|----|-------|------|----------|-------|
| A-01 | "Add to order" is a `div`: no keyboard, no role | 2.1.1, 4.1.2 | Critical | menu |
| A-02 | Pickup time custom dropdown unusable by keyboard/screen reader | 2.1.1, 4.1.2, 1.3.1 | Critical | order |
| A-03 | Order form fields lack proper labels (placeholder-only, unassociated, select unnamed) | 1.3.1, 3.3.2, 4.1.2 | Critical | order (also menu, index inputs) |
| A-04 | Allergen popup: trigger unreachable, no dialog semantics, no focus management, no Esc | 2.1.1, 2.4.3, 4.1.2 | Serious | menu |
| A-05 | Menu filter tabs are `div`s, no keyboard, no state | 2.1.1, 4.1.2 | Serious | menu |
| A-06 | Form errors shown by red border only, not described or tied to field | 1.4.1, 3.3.1, 4.1.2 | Serious | order |
| A-07 | Status messages not announced (cart add, cart count, order success, newsletter, search results) | 4.1.3 | Serious | all |
| A-08 | Focus indicator removed site-wide | 2.4.7 | Serious | all |
| A-09 | Carousel auto-rotates with no pause; arrows are unreachable `div`s; hidden slides exposed | 2.2.2, 2.1.1, 4.1.2 | Serious | index |
| A-10 | Mobile menu button has no name; expanded state never updated | 4.1.2 | Serious | all |
| A-11 | Images: missing, filename or "image"/"photo" alt text; logo/cart icon unnamed | 1.1.1 | Serious | all |
| A-12 | Links without a name or with vague names | 2.4.4, 4.1.2 | Serious | all |
| A-13 | Text colour contrast below 4.5:1 | 1.4.3 | Serious | all |
| A-14 | Page zoom disabled in viewport meta | 1.4.4 | Serious | all |
| A-15 | No landmarks, no `main`, no skip link; heading structure is styling | 1.3.1, 2.4.1, 2.4.6 | Moderate | all |
| A-16 | `lang` attribute missing on home page | 3.1.1 | Moderate | index |
| A-17 | Positive `tabindex="1"` on menu search puts it before the header in tab order | 2.4.3 | Moderate | menu |
| A-18 | Current page shown by colour only | 1.4.1, 4.1.2 | Moderate | all |
| A-19 | Map iframe has no title | 4.1.2 | Moderate | index |

19 findings: 3 Critical, 11 Serious, 5 Moderate, 0 Minor.

### A-01 "Add to order" controls cannot be reached or used by keyboard
- WCAG: 2.1.1 Keyboard (A), 4.1.2 Name, Role, Value (A)
- Severity: Critical (blocks ordering for keyboard and screen-reader users; this is the customer's reported complaint)
- Where: menu.html, all 6 `.add-btn` (`<div class="add-btn" data-name=... data-price=...>`)
- Evidence: keyboard-walk (desktop and mobile) lists `div.add-btn "Add to order"` x6 under "Clickable but never reached by Tab"; the Tab sequence ends "focus left the page" without visiting them. Markup is a `<div>` with a click listener only (js/site.js "add to order"). Button text is swapped to "Added!" for 1.2s with no announcement (see A-07).
- Fix guidance: change to `<button type="button" class="add-btn" data-name data-price>`; give an accessible name per product, e.g. `aria-label="Add Country sourdough to order"`; reset button styling in CSS. Keep class, data attributes and `#cart-count` update.
- Must keep working: `.add-btn` with `data-name`/`data-price` and `#cart-count` increment (smoke test).

### A-02 Pickup time custom dropdown cannot be used by keyboard or screen reader
- WCAG: 2.1.1 (A), 4.1.2 (A), 1.3.1 (A)
- Severity: Critical (pickup time is a required field; the form cannot be submitted without it)
- Where: order.html `.dropdown[data-pickup-time]` (`div.selected`, 4 `div.option`, hidden `input#pickup_time`)
- Evidence: keyboard-walk lists `div.selected "Choose a time"` under "Clickable but never reached by Tab" on desktop and mobile. Tab order goes from `input#pickup_date` straight to `select` (location). Markup is divs with click listeners; no role, no aria-expanded, no arrow/Esc handling; `<label>` has no `for`.
- Fix guidance: replace with a native `<select name="pickup_time" id="pickup_time">` with a "Choose a time" placeholder option and a `<label for="pickup_time">`; or build a full listbox/combobox pattern. Native select is the recommended route. Validation in site.js reads `form.elements.pickup_time` and toggles `.invalid` on `.dropdown .selected`; update accordingly.
- Must keep working: field named `pickup_time`; `[data-pickup-time]` may be dropped if it becomes a native select (brief allows); order success still shows "Thanks".

### A-03 Form fields lack accessible labels
- WCAG: 1.3.1 Info and Relationships (A), 3.3.2 Labels or Instructions (A), 4.1.2 (A)
- Severity: Critical (screen-reader users cannot identify name, email, phone, location fields on the ordering form)
- Where:
  - order.html `input#name`: `<label>` without `for` (axe `label`, critical)
  - order.html `input#email`, `input#phone`: no label at all, placeholder "Email *" / "Phone *" only; label vanishes on typing
  - order.html `select[name=location]`: no label (axe `select-name`, critical)
  - order.html label for "Pickup time" has no `for` (see A-02)
  - menu.html `input.search`: placeholder only
  - index.html `.newsletter input[type=email]`: placeholder only
- Evidence: axe `label` and `select-name` critical on order.html; keyboard-walk reports `input#name name=""` and the location select named only by its option text.
- Fix guidance: add visible `<label for=...>` for name, email, phone, location; add a label (visible or visually hidden) for search and newsletter input; add `autocomplete` (name, email, tel) per 1.3.5. Keep the `*` marker with "required" explained in text, and add `aria-required="true"` or `required` (form has `novalidate`, so JS validation can stay).
- Must keep working: field names `name`, `email`, `phone`, `pickup_date`, `pickup_time`; `.search`; `.newsletter`.

### A-04 Allergen popup is not keyboard accessible and is not a proper dialog
- WCAG: 2.1.1 (A), 2.4.3 Focus Order (A), 4.1.2 (A), 1.1.1/1.3.1 for close control name
- Severity: Serious (allergen information is a safety need and is unreachable by keyboard)
- Where: menu.html 6 `span.allergen-link`; `#allergen-modal`, `.modal`, `span.close`
- Evidence: keyboard-walk lists `span.allergen-link "Allergens"` x6 as never reached. Modal markup has no `role="dialog"`/`aria-modal`/`aria-labelledby`; `.close` is a `<span>×</span>` with no name; site.js only toggles class `show`: no focus moved in, no focus return, no Esc, no Tab containment, background stays reachable.
- Fix guidance: make triggers `<button type="button" class="allergen-link">` with a specific name (e.g. "Allergens for Country sourdough"); give the modal `role="dialog" aria-modal="true" aria-labelledby="allergen-title"`; make `.close` a `<button aria-label="Close">`; on open move focus into the dialog, trap Tab, close on Esc, and return focus to the trigger.
- Must keep working: `.allergen-link`, `#allergen-modal`, `#allergen-modal .close` (smoke test).

### A-05 Menu filter tabs cannot be used by keyboard and expose no state
- WCAG: 2.1.1 (A), 4.1.2 (A)
- Severity: Serious (keyboard users cannot filter the menu)
- Where: menu.html `.filters .tab[data-filter]` x3 (All, Breads, Pastries)
- Evidence: keyboard-walk lists all three `div.tab` under "Clickable but never reached by Tab". Active state is a CSS class only.
- Fix guidance: use `<button type="button" class="tab" data-filter aria-pressed="true|false">` (update `aria-pressed` in the click handler); wrap in a labelled group. Announce result count (see A-07).
- Must keep working: `.filters [data-filter]`, `.product[data-category]` filtering.

### A-06 Form errors are conveyed by colour only
- WCAG: 1.4.1 Use of Color (A), 3.3.1 Error Identification (A), 4.1.2 (A)
- Severity: Serious (a failed submit gives screen-reader users no message at all)
- Where: order.html `#order-form`; js/site.js order form handler; CSS `.invalid { border-color: #e05a47 }`, `.req`
- Evidence: on submit, handler only toggles class `invalid` (red border) on name, email, phone, date and `.dropdown .selected`. No error text, no `aria-invalid`, no `aria-describedby`, no focus move, no summary. Email accepts any string with "@" at position >0, with no description of the expected format.
- Fix guidance: per-field error text in an element linked by `aria-describedby`, `aria-invalid="true"`, error text starting with a word such as "Error:"; move focus to the first invalid field or to an error summary; keep the red border as an extra cue only.
- Must keep working: `#order-form` validation, `#order-success` containing "Thanks".

### A-07 Status messages are not announced
- WCAG: 4.1.3 Status Messages (AA)
- Severity: Serious (screen-reader users get no confirmation that an item was added or the order was placed)
- Where:
  - menu.html: "Added!" text swap on `.add-btn`; `#cart-count` update (all pages); search/filter results change silently
  - order.html: `#order-success` (`display:none` to `.show`, no `role`)
  - index.html: `.nl-msg` "Subscribed!" span with no live region
- Evidence: no `aria-live`, `role="status"` or `role="alert"` anywhere in the three pages or site.js (grep).
- Fix guidance: add a visually hidden `role="status"` (polite) region and write "Country sourdough added to order, 3 items" into it; put `role="status"` on `#order-success` and `.nl-msg`; announce "N items shown" for filter/search. Do not move focus. Give `#cart-count` context (e.g. visually hidden "items in order").
- Must keep working: `#cart-count`, `#order-success`, `.nl-msg`.

### A-08 Keyboard focus indicator removed
- WCAG: 2.4.7 Focus Visible (AA)
- Severity: Serious (keyboard users cannot see where they are)
- Where: css/style.css line `*:focus { outline: none; }`: every page, every focusable element
- Evidence: keyboard-walk reports `focus-indicator=NO` at every stop on all 3 pages, desktop and mobile.
- Fix guidance: delete the rule and add `:focus-visible { outline: 3px solid #2f4a3a; outline-offset: 2px; }` (with a light variant on dark backgrounds); ensure 3:1 contrast against adjacent colours.

### A-09 Carousel: auto-rotation without control, arrows not operable, hidden slides exposed
- WCAG: 2.2.2 Pause, Stop, Hide (A), 2.1.1 (A), 4.1.2 (A), 1.1.1 (A)
- Severity: Serious
- Where: index.html `.carousel`, `.arrow.prev`, `.arrow.next`, 3 `.slide`
- Evidence: site.js `setInterval(function(){ show(i+1); }, 4000)` runs forever with no pause control, longer than 5s of motion. keyboard-walk lists `div.arrow.prev "‹"` and `div.arrow.next "›"` as never reached. Arrows are `<div>` with no name. Inactive slides use `opacity:0` only, so their images and captions stay in the accessibility tree. No carousel role or slide position.
- Fix guidance: add a real Pause/Play `<button>`, stop auto-rotation on hover/focus (or remove it); make arrows `<button type="button" class="arrow prev" aria-label="Previous slide">` and Next; keep `.slide`, `.next`, `.prev`; mark carousel `role="region" aria-roledescription="carousel" aria-label=...`; hide inactive slides from AT (`aria-hidden`/`visibility:hidden`); respect `prefers-reduced-motion`. Consider announcing slide changes only when rotation is off.
- Must keep working: `.carousel .slide`, `.carousel .next`, `.carousel .prev`.

### A-10 Mobile menu button has no name and does not report state
- WCAG: 4.1.2 Name, Role, Value (A)
- Severity: Serious (on mobile, navigation depends on this control; screen-reader users hear an unnamed button)
- Where: `button.burger` on index.html, menu.html, order.html
- Evidence: axe `button-name` critical x3; keyboard-walk (mobile) shows `button.burger name=""`. It has `aria-expanded="false"` hard-coded; site.js only toggles class `open` on `.nav` and never updates the attribute. Also no `aria-controls`.
- Fix guidance: add `aria-label="Menu"` (the three spans are decorative), `aria-controls` pointing to the nav id, toggle `aria-expanded` in the handler; close on Esc.
- Must keep working: `.burger` toggles `.nav`.

### A-11 Image alternative text is missing, meaningless, or wrong
- WCAG: 1.1.1 Non-text Content (A)
- Severity: Serious (axe flags image-alt as critical; information in photos and the logo name are lost)
- Where:
  - All pages: logo `img[src$="logo.svg"]` (no alt; sole content of home link) and cart `img[src$="bag.svg"]` (no alt)
  - index.html: hero slides `alt="IMG_2041.jpg"`, `"IMG_2042.jpg"`, `"IMG_2043.jpg"` (file names); 3 `.card img` (cinnamon, rye, eclair) have no alt
  - menu.html: sourdough, rye, cinnamon `img` no alt; baguette `alt="image"`, croissant `alt="image"`, eclair `alt="photo"`
- Evidence: axe `image-alt` critical: 5 on index, 5 on menu, 2 on order. Alt values read directly from HTML.
- Fix guidance: logo `alt="Harbor & Pine Bakery"` (link then named, see A-12); cart icon `alt=""` and name the link; hero slides describe the picture (e.g. "Loaves of sourdough on a wooden board"; confirm against the images) or `alt=""` where the caption already says it; product images adjacent to the product name are decorative: `alt=""` (or a short real description).
- Must keep working: nothing in smoke tests depends on alt text.

### A-12 Links without names or with vague names
- WCAG: 2.4.4 Link Purpose (A), 4.1.2 (A), 1.1.1
- Severity: Serious
- Where:
  - All pages: logo link `a[href="index.html"]` (name empty); Instagram and Facebook footer links (SVG only, no name); cart link `a.cart` named "0"
  - index.html: three "Read more" links, identical text, different targets context
  - All pages: footer "Click here" link (`href="#"`, goes nowhere; reported by keyboard-walk as "Clickable but never reached by Tab" because it is hidden or `#`)
- Evidence: axe `link-name` serious x3 per page; keyboard-walk shows `a name=""` stops and `a.cart name="0"`.
- Fix guidance: logo alt (A-11); `aria-label="Instagram"`/`"Facebook"` and mark SVGs `aria-hidden="true" focusable="false"`; cart link name "Order, N items"; "Read more about Dark harbor rye" via `aria-label` or hidden text; make privacy link text "Privacy policy" and point it to a real page, or remove it.
- Must keep working: `#cart-count` inside the cart link.

### A-13 Text and control colour contrast below minimum
- WCAG: 1.4.3 Contrast (Minimum) (AA)
- Severity: Serious (low-vision users cannot read prices, buttons, helper text)
- Where (axe `color-contrast`: 8 hits index, 29 menu, 5 order):
  - `.add-btn` white on `#e8c27a`, and `.btn` white on `#e8c27a` (also `.cart #cart-count` white on `#e8c27a`)
  - `.muted` `#b0a898` on white/cream (menu items, order notice)
  - `.price` `#c9a66b` on white
  - `.tagline` `#a3a3a3` on cream (index)
  - `.allergen-link` `#8c8c8c` on white
  - `.filters .tab` `#6b6b6b` on `#efe6d6`
  - `.nav a.current` `#b8935a` on white
  - `.site-footer` text `#a69f92` on `#f6efe4`
  - `.success` `#5f8f6f` on `#e6f2ea`
  - Inputs: border `#d9d2c5`/`#ddd` is a weak boundary (1.4.11, check)
- Evidence: axe results in output/axe-audit.json (rule `color-contrast`) for index, menu and order; colours read from css/style.css.
- Fix guidance: darken to at least 4.5:1: gold buttons use dark green text (`#2f4a3a` on `#e8c27a`) or darker gold fill with white text; text greys/golds to roughly `#6b5f4b`, `#7a5c1e`, `#595959`. Keep brand green `#2f4a3a` and gold look.
- Must keep working: no behaviour impact.

### A-14 Zoom and scaling disabled
- WCAG: 1.4.4 Resize Text (AA)
- Severity: Serious (low-vision users on phones cannot pinch-zoom)
- Where: `<meta name="viewport" content="..., maximum-scale=1, user-scalable=no">` on all 3 pages
- Evidence: axe `meta-viewport` on each page; markup read directly.
- Fix guidance: use `content="width=device-width, initial-scale=1"`.

### A-15 No landmarks or skip link; headings are styled text
- WCAG: 1.3.1 (A), 2.4.1 Bypass Blocks (A), 2.4.6 Headings and Labels (AA)
- Severity: Moderate
- Where:
  - All pages: header, nav and footer are `div`s; no `<main>`; no skip link
  - index.html: page title "Baked slow, by the harbor." is `div.hero-title`, so no `<h1>`; sections use `h3`, `h4` with no `h2`
  - order.html: `<h3>Your order</h3>` follows `<h1>` (skips a level)
  - order.html: `#order-summary` is a list (OK); fields are not grouped
- Evidence: axe `region` (many), `landmark-one-main`, `heading-order`, `page-has-heading-one` in output/axe-audit.json; markup read.
- Fix guidance: `<header>`, `<nav aria-label="Main">`, `<main id="main">`, `<footer>`; add "Skip to main content" link as first focusable item; make hero-title an `<h1>` (visual style kept via class), use `h2`/`h3` in order; use `<fieldset>/<legend>` where useful.

### A-16 Home page has no language declared
- WCAG: 3.1.1 Language of Page (A)
- Severity: Moderate
- Where: index.html `<html>` (menu.html and order.html have `lang="en"`)
- Evidence: axe `html-has-lang` serious on index.html.
- Fix guidance: `<html lang="en">`.

### A-17 Positive tabindex on menu search
- WCAG: 2.4.3 Focus Order (A)
- Severity: Moderate
- Where: menu.html `input.search tabindex="1"`
- Evidence: axe `tabindex` serious; keyboard-walk menu.html puts `input.search` at stop 1, before the logo and navigation.
- Fix guidance: remove the `tabindex` attribute; DOM order already puts search before the filters.
- Must keep working: `.search` filtering.

### A-18 Current page indicated by colour alone
- WCAG: 1.4.1 Use of Color (A), 4.1.2 (A)
- Severity: Moderate
- Where: `.nav a.current` on all pages (gold colour only; no underline/weight change, no `aria-current`); active filter tab is also a colour change only (see A-05)
- Evidence: css/style.css `.nav a.current { color: #b8935a; }`; keyboard-walk shows no distinct name/state.
- Fix guidance: add `aria-current="page"` and a non-colour cue (underline or bold) to the current link.

### A-19 Map iframe has no title
- WCAG: 4.1.2 (A)
- Severity: Moderate
- Where: index.html footer `<iframe srcdoc=...>`
- Evidence: axe `frame-title` serious on index.html.
- Fix guidance: add `title="Map: 14 Wharf Street, Port Alder"`; make sure the address is also given as text (it is, in the footer).

## Manual pass summary

| Check | Result |
|-------|--------|
| 1.1.1 alt text | Fail (A-11) |
| 1.3.1 structure and labels | Fail (A-03, A-15) |
| 1.4.1 colour alone | Fail (A-06, A-18) |
| 2.1.1 / 2.1.2 keyboard | Fail (A-01, A-02, A-04, A-05, A-09). No keyboard trap found: Tab always moves on; on menu.html focus leaves the page after the last link |
| 2.2.2 moving content | Fail (A-09) |
| 2.4.3 / 2.4.7 focus order and visibility | Fail (A-04 focus not moved into popup or returned, A-08, A-17) |
| 3.3.1 / 3.3.2 errors and labels | Fail (A-03, A-06) |
| 4.1.2 custom widgets | Fail (A-01, A-02, A-04, A-05, A-09, A-10) |
| 4.1.3 status messages | Fail (A-07) |

## Not tested / needs a human
- Real screen-reader testing (NVDA, JAWS, VoiceOver, TalkBack): findings above are from code and automated tools, not spoken output.
- Real alt-text quality: someone who knows the photos must write the descriptions; I have not judged what hero-*.svg and product images show.
- White caption text over carousel images (`.caption`, `text-shadow: none`): contrast depends on image pixels; axe cannot judge it. Check visually.
- Contrast of borders and focus rings (1.4.11) and states (hover) after fixes.
- Zoom to 200% and 400% reflow, text spacing, and landscape orientation on real devices.
- Touch target size and mobile gestures (2.5.5/2.5.8) on small phones.
- Reading level and clarity of copy, e.g. the allergen wording and the "made in a kitchen that handles nuts and sesame" notice.
- The privacy link goes to `#`; whether a privacy page exists is a content question for the client.
- Cross-browser behaviour of `input[type=date]` with assistive technology.
