# Accessibility findings — Harbor & Pine Bakery

Audited the original, read-only `client-site/` on 2026-12-10. `node tools/audit.js client-site --json output/axe-audit.json` scanned all three pages at desktop and mobile widths. Its 73 WCAG A/AA and 39 best-practice results are **element-level hits**, grouped below by cause. `keyboard-walk.js` was run on every page at both widths. Manual code review and targeted browser interaction covered the controls and form states that the automated scan cannot judge.

| ID | Title | WCAG criterion | Severity | Pages |
| --- | --- | --- | --- | --- |
| A-01 | “Add to order” controls cannot be used by keyboard | 2.1.1, 4.1.2 | Critical | menu.html |
| A-02 | Pickup time cannot be selected by keyboard | 2.1.1, 3.3.2, 4.1.2 | Critical | order.html |
| A-03 | Order errors use only border colour and give no error text | 1.4.1, 3.3.1 | Critical | order.html |
| A-04 | Several inputs lack visible, connected labels and required state | 1.3.1, 3.3.2, 4.1.2 | Serious | index.html, menu.html, order.html |
| A-05 | Allergen popup cannot be operated or navigated as a dialog | 2.1.1, 2.4.3, 4.1.2 | Serious | menu.html |
| A-06 | Menu filters are mouse-only and do not expose selection | 1.4.1, 2.1.1, 4.1.2 | Serious | menu.html |
| A-07 | Visible keyboard focus is removed site-wide | 2.4.7 | Serious | all three |
| A-08 | Mobile menu button has no name and reports the wrong state | 4.1.2 | Serious | all three |
| A-09 | Image-only navigation links lack useful names | 1.1.1, 2.4.4, 4.1.2 | Serious | all three |
| A-10 | Pale text, prices and navigation have insufficient contrast | 1.4.3 | Serious | all three |
| A-11 | White text on gold action controls has insufficient contrast | 1.4.3 | Serious | all three |
| A-12 | Cart, subscription and order results are not live announcements | 4.1.3 | Serious | all three |
| A-13 | Viewport settings disable user scaling | 1.4.4 | Serious | all three |
| A-14 | Carousel arrows cannot be used by keyboard | 2.1.1, 4.1.2 | Moderate | index.html |
| A-15 | Carousel moves indefinitely without a pause control | 2.2.2 | Moderate | index.html |
| A-16 | Product and hero images lack useful alternatives | 1.1.1 | Moderate | index.html, menu.html |
| A-17 | Visually distinct page regions lack landmarks | 1.3.1 | Moderate | all three |
| A-18 | Heading structure does not reflect the visual hierarchy | 1.3.1 | Moderate | all three |
| A-19 | Menu search jumps ahead of the page header in Tab order | 2.4.3 | Moderate | menu.html |
| A-20 | Current navigation page is indicated by colour alone | 1.4.1 | Moderate | all three |
| A-21 | Home page has no document language | 3.1.1 | Moderate | index.html |
| A-22 | Map iframe has no accessible title | 4.1.2 | Moderate | index.html |

### A-01 “Add to order” controls cannot be used by keyboard
- WCAG: 2.1.1 Keyboard (A), 4.1.2 Name, Role, Value (A)
- Severity: Critical (blocks adding any product to an order by keyboard)
- Where: `menu.html`, all six `.add-btn[data-name][data-price]` controls: Country sourdough, Harbor baguette, Dark harbor rye, Butter croissant, Cardamom cinnamon knot, Espresso éclair.
- Evidence: Both desktop and mobile keyboard walks list six `div.add-btn "Add to order"` entries under “Clickable but never reached by Tab.” `menu.html:31-36` uses `<div class="add-btn">`; `js/site.js:47-53` attaches only a `click` listener. A mouse click on the first control changed `#cart-count` to `1`, confirming that the control works only through that path.
- Fix guidance: Make each control a named native button, preferably “Add [product] to order,” with keyboard activation. Retain `class="add-btn"`, `data-name` and `data-price`.
- Must keep working: Each `.add-btn` still adds the matching product and price, and `#cart-count` updates as specified in the client brief.

### A-02 Pickup time cannot be selected by keyboard
- WCAG: 2.1.1 Keyboard (A), 3.3.2 Labels or Instructions (A), 4.1.2 Name, Role, Value (A)
- Severity: Critical (the required pickup time blocks keyboard-only order completion)
- Where: `order.html:33-40`, the `.dropdown .selected` control, its four `.option` choices, and hidden `input[name="pickup_time"]`.
- Evidence: Both keyboard walks list `div.selected "Choose a time"` as clickable but never reached by Tab. `js/site.js:70-77` opens and chooses options through `click` listeners only. The visible `div` elements have no native control role, name, expanded state or keyboard handling; the only named form input is `type="hidden"`. An empty submission marks the visible `.selected` invalid, but it remains unreachable by keyboard.
- Fix guidance: Use a visible native `<select name="pickup_time">` with a connected label, or implement the complete keyboard and accessible-state pattern for `[data-pickup-time]`.
- Must keep working: `#order-form` still submits the selected `pickup_time`, and the order success path still displays `#order-success`.

### A-03 Order errors use only border colour and give no error text
- WCAG: 1.4.1 Use of Color (A), 3.3.1 Error Identification (A)
- Severity: Critical (a customer cannot tell what prevented an order, especially without sight)
- Where: `order.html`, all five required fields named `name`, `email`, `phone`, `pickup_date` and `pickup_time`.
- Evidence: `js/site.js:92-98` checks the five fields and only toggles `.invalid`; `css/style.css:63` defines `.invalid` solely as a red border. In a browser, submitting the empty form marked all five fields invalid, created no `[role="alert"]` or `[aria-invalid="true"]` element, left focus on “Place order,” and showed no success message. The form has `novalidate` at `order.html:27`, so native validation does not supply error text.
- Fix guidance: Put a specific visible text error next to every invalid field, connect it with `aria-describedby`, set `aria-invalid`, and direct focus or an error summary to the problems on submit. Explain an invalid email separately from a missing value.
- Must keep working: Keep `#order-form` and the five required field `name` attributes; a valid order must still show `#order-success` containing “Thanks.”

### A-04 Several inputs lack visible, connected labels and required state
- WCAG: 1.3.1 Info and Relationships (A), 3.3.2 Labels or Instructions (A), 4.1.2 Name, Role, Value (A)
- Severity: Serious (form purpose and required fields are unclear to screen-reader users)
- Where: `index.html:42` newsletter email input; `menu.html:24` `.search`; `order.html:28-30` `name`, `email`, `phone`; `order.html:33-40` pickup-time widget; `order.html:43` location `<select>`. The existing `pickup_date` and notes labels are correctly connected.
- Evidence: The newsletter and search inputs use placeholders without `<label>`. On the order page, `<label>Full name *</label>` has no `for="name"`, email and phone have placeholder-only text, “Pickup time *” is disconnected from the custom widget, and location has no label. Axe reports `label` for `#name` and `select-name` for location; the source shows the remaining visible-label gaps. None of the five required order inputs has a `required` attribute or `aria-required` state.
- Fix guidance: Add persistent visible `<label for>` associations for native inputs and the location select; give the pickup-time control a programmatic label and required state. Keep the visible required instructions and expose required state to assistive technology.
- Must keep working: Preserve `.newsletter`, `.search`, `#order-form`, and the order field names used by the existing scripts and smoke checks.

### A-05 Allergen popup cannot be operated or navigated as a dialog
- WCAG: 2.1.1 Keyboard (A), 2.4.3 Focus Order (A), 4.1.2 Name, Role, Value (A)
- Severity: Serious (customers cannot reliably open, inspect or close allergen information)
- Where: `menu.html:31-36`, all six `.allergen-link` triggers; `menu.html:39-45`, `#allergen-modal` and its `.close` control.
- Evidence: Desktop and mobile walks list all six `span.allergen-link "Allergens"` triggers as unreachable by Tab. The close control is a `<span>` (`menu.html:41`). The popup has no dialog role or accessible title relation, and `js/site.js:57-65` only adds/removes `.show` on click; it never moves or restores focus and has no Escape handler. In a browser, opening the popup left focus on `BODY`; pressing Esc kept it open, then Tab focused an Instagram link behind the visible popup.
- Fix guidance: Use native buttons for the triggers and close control; expose `#allergen-modal` as a named dialog, move focus inside when opened, contain keyboard focus while open, close on Esc, and restore focus to the trigger.
- Must keep working: Each `.allergen-link` still opens `#allergen-modal` with the matching allergen text, and `#allergen-modal .close` still closes it.

### A-06 Menu filters are mouse-only and do not expose selection
- WCAG: 1.4.1 Use of Color (A), 2.1.1 Keyboard (A), 4.1.2 Name, Role, Value (A)
- Severity: Serious (keyboard users cannot narrow the menu; selection is not announced)
- Where: `menu.html:25-28`, all three `.filters [data-filter]` controls: All, Breads, Pastries.
- Evidence: Both keyboard walks list `div.tab.active "All"`, `div.tab "Breads"` and `div.tab "Pastries"` as unreachable by Tab. `js/site.js:26-35` handles only clicks and toggles `.active`; `css/style.css:49-50` distinguishes the selected filter only by background/text colour. The `div` elements expose no button/tab role or selected state.
- Fix guidance: Use native buttons with a programmatic selected/pressed state and a visible non-colour cue, or implement the full tab pattern if these are tabs.
- Must keep working: Retain `.filters [data-filter]`, `.product[data-category]` and search filtering behavior.

### A-07 Visible keyboard focus is removed site-wide
- WCAG: 2.4.7 Focus Visible (AA)
- Severity: Serious (keyboard users cannot track their position)
- Where: Every focusable control and link in `index.html`, `menu.html` and `order.html`, including navigation, forms, links and the mobile `.burger`.
- Evidence: `css/style.css:3` applies `*:focus { outline: none; }` without a replacement focus style. In all six keyboard walks, every recorded Tab stop reports `focus-indicator=NO`.
- Fix guidance: Remove the blanket rule and provide a strong visible `:focus-visible` indicator for links, native inputs and custom controls.
- Must keep working: Existing navigation, `.burger`, `.search`, `.newsletter` and `#order-form` interactions still operate normally.

### A-08 Mobile menu button has no name and reports the wrong state
- WCAG: 4.1.2 Name, Role, Value (A)
- Severity: Serious (screen-reader users cannot identify the navigation control or tell whether it opened)
- Where: The `.burger` button in `index.html:13`, `menu.html:13` and `order.html:13`, visible at the mobile breakpoint.
- Evidence: Axe reports `button-name` on all three mobile pages; the keyboard walks name the button `""`. Each button contains only three decorative `<span>` bars and starts with `aria-expanded="false"`. `js/site.js:12` toggles `.nav.open` but never updates `aria-expanded`. A mobile browser check showed `open: true` while `expanded: "false"`, with no `aria-label` or `aria-controls`.
- Fix guidance: Give the button a clear name such as “Menu,” associate it with `.nav`, and update `aria-expanded` whenever the menu toggles.
- Must keep working: `.burger` must continue to toggle `.nav` on mobile.

### A-09 Image-only navigation links lack useful names
- WCAG: 1.1.1 Non-text Content (A), 2.4.4 Link Purpose (In Context) (A), 4.1.2 Name, Role, Value (A)
- Severity: Serious (the home and order/cart links are unclear, and social links are unnamed)
- Where: On each of `index.html`, `menu.html` and `order.html`: the logo link `<a href="index.html">` with `img/logo.svg`, the `.cart` link with `img/bag.svg` and `#cart-count`, and both `.social a` links (Instagram and Facebook): 12 links total.
- Evidence: Axe reports `link-name` for the logo and both SVG-only social links on each page, plus `image-alt` for logo and bag images. The keyboard walks show the logo link name as `""` and cart link name as only `"0"`; the markup at each page's lines 12, 18 and 50-55 provides no other text or accessible label. The cart's number does not say what the link does.
- Fix guidance: Name the logo link “Harbor & Pine Bakery home,” the cart link “Order/cart, [count] items,” and each social link by service. Give meaningful image alt where it supplies the link name; otherwise use empty alt for decorative icons inside a named link.
- Must keep working: The logo still leads home, `.cart` still leads to `order.html`, and `#cart-count` still displays the item count.

### A-10 Pale text, prices and navigation have insufficient contrast
- WCAG: 1.4.3 Contrast (Minimum) (AA)
- Severity: Serious (key descriptions, prices and navigation are hard to read)
- Where: All 34 non-button text elements reported by axe: `.nav a.current` (one per page, desktop), `.tagline` (home), `.muted` (three home cards, six menu cards, one order instruction), `.filters .tab[data-filter="bread"], [data-filter="pastry"]` (menu), `.price` (all six menu cards), `.allergen-link` (all six menu cards), and both `.site-footer p` elements on each page.
- Evidence: Axe `color-contrast` results in `output/axe-audit.json` give `.muted` 2.35:1 on white cards, `.price` 2.29:1, `.allergen-link` 3.36:1, footer text 2.29:1, `.tagline` 2.36:1, current navigation 2.85:1, and inactive filter labels 4.3:1; each is below the reported 4.5:1 target. The colours originate in `css/style.css:12,33,41-42,45,49,78`.
- Fix guidance: Darken these text colours and recheck each foreground/background combination at both widths while keeping the dark-green and warm-gold brand recognizable.
- Must keep working: The active page and menu filters must remain visually distinguishable, and all menu product descriptions, prices and allergen controls remain visible.

### A-11 White text on gold action controls has insufficient contrast
- WCAG: 1.4.3 Contrast (Minimum) (AA)
- Severity: Serious (primary actions are hard to read)
- Where: `index.html` newsletter `.btn`, all six menu `.add-btn` controls, and `order.html` submit `.btn`: eight controls total.
- Evidence: Axe reports each control under `color-contrast`; white `#ffffff` text on gold `#e8c27a` is 1.68:1, below the reported 4.5:1 target. Both styles are defined at `css/style.css:43,65`.
- Fix guidance: Use sufficiently dark text on the gold background or a sufficiently dark gold background, and verify normal and hover states.
- Must keep working: `.add-btn`, `.newsletter .btn` and `#order-form .btn` must retain their add, sign-up and submit actions.

### A-12 Cart, subscription and order results are not live announcements
- WCAG: 4.1.3 Status Messages (AA)
- Severity: Serious (screen-reader users may not hear that an action succeeded)
- Where: `menu.html` all six `.add-btn` feedback texts and `#cart-count`; `index.html` `.newsletter .nl-msg`; `order.html` `#order-success` and `#cart-count` after order placement.
- Evidence: `js/site.js:5-7,47-52` changes the cart count and button text; `js/site.js:99-102` reveals `#order-success`; `js/site.js:105-107` writes “Subscribed!” into `.nl-msg`. None of these containers has `role="status"` or `aria-live` in the HTML. In a browser, a valid order showed `#order-success` while focus stayed on “Place order,” and the success element had no role or live attribute; the newsletter result likewise had no role or live attribute.
- Fix guidance: Add persistent, appropriate status regions before updates and announce cart changes, subscription results and order confirmation without forcing focus away from the user's task.
- Must keep working: Preserve `#cart-count`, `.add-btn`, `.newsletter` and `#order-success` text and behavior, including “Thanks” on order success.

### A-13 Viewport settings disable user scaling
- WCAG: 1.4.4 Resize Text (AA)
- Severity: Serious (the settings can prevent people from magnifying the page on mobile)
- Where: The viewport `<meta>` element at line 5 in `index.html`, `menu.html` and `order.html`.
- Evidence: All three use `content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"`; axe reports `meta-viewport` on each page at desktop and mobile widths.
- Fix guidance: Remove `maximum-scale=1` and `user-scalable=no`; verify that content and controls remain usable when enlarged.
- Must keep working: Mobile navigation and the menu, popup and order form remain usable at narrow and enlarged widths.

### A-14 Carousel arrows cannot be used by keyboard
- WCAG: 2.1.1 Keyboard (A), 4.1.2 Name, Role, Value (A)
- Severity: Moderate (manual slide navigation is unavailable to keyboard users)
- Where: `index.html:26-27`, `.carousel .prev` and `.carousel .next`.
- Evidence: Desktop and mobile keyboard walks list `div.arrow.prev "‹"` and `div.arrow.next "›"` as clickable but never reached by Tab. They are `<div>` elements with only `click` listeners at `js/site.js:20-22`, without a button role or descriptive names.
- Fix guidance: Use named native buttons for “Previous slide” and “Next slide.”
- Must keep working: Keep `.carousel .prev`, `.carousel .next` and `.carousel .slide` so both arrows still change slides.

### A-15 Carousel moves indefinitely without a pause control
- WCAG: 2.2.2 Pause, Stop, Hide (A)
- Severity: Moderate (moving content can distract users and interrupt reading)
- Where: The carousel on `index.html:22-28`.
- Evidence: `js/site.js:19` starts `setInterval(..., 4000)` whenever slides exist; no clear, pause or stop control appears in `index.html` or the carousel script. It therefore continues cycling beyond five seconds.
- Fix guidance: Provide a keyboard-accessible pause/play control and stop rotation when appropriate, including when focus is within the carousel.
- Must keep working: `.carousel .slide` and the existing `.next` and `.prev` navigation still show the intended slides.

### A-16 Product and hero images lack useful alternatives
- WCAG: 1.1.1 Non-text Content (A)
- Severity: Moderate (image meaning is missing or replaced by file names and generic words)
- Where: `index.html:23-25` all three hero images; `index.html:35-37` all three special-card images; `menu.html:31-36` all six product-card images. Shared logo and bag images are covered in A-09.
- Evidence: Hero images use `alt="IMG_2041.jpg"`, `IMG_2042.jpg` and `IMG_2043.jpg`. All three home special-card images lack `alt`. On the menu, sourdough, rye and cinnamon images lack `alt`; baguette and croissant say `alt="image"`, and éclair says `alt="photo"`. Axe reports the six missing-alt card images; the source shows the six non-meaningful strings.
- Fix guidance: Give informative images concise alternatives tied to their content. If a card image adds no information beyond its adjacent product heading, use `alt=""`; do the same for a purely decorative slide image when its visible caption carries all meaning.
- Must keep working: The carousel and product cards remain visually intact and keep their existing product names and filtering hooks.

### A-17 Visually distinct page regions lack landmarks
- WCAG: 1.3.1 Info and Relationships (A)
- Severity: Moderate (screen-reader users cannot jump directly to the main content or navigation)
- Where: In all three pages, `.site-header`, `.nav`, the page-content `.wrap` (plus home carousel and hero content), and `.site-footer` are generic `<div>` containers rather than header, navigation, main and footer landmarks.
- Evidence: Axe reports `landmark-one-main` for all three pages and `region` for their header, navigation, content and footer descendants. The markup at `index.html:10-57`, `menu.html:10-57` and `order.html:10-60` uses only `<div>` wrappers for those visual regions. The order summary itself is a real `<ul>`.
- Fix guidance: Use semantic `<header>`, `<nav>`, one `<main>`, and `<footer>` around the existing content, with clear boundaries around the home carousel and page content.
- Must keep working: Preserve the `.site-header`, `.nav`, `.wrap` and `.site-footer` classes, including the mobile `.burger` and `.nav` behavior.

### A-18 Heading structure does not reflect the visual hierarchy
- WCAG: 1.3.1 Info and Relationships (A)
- Severity: Moderate (heading navigation gives an incomplete or confusing outline)
- Where: `index.html:30,33,35-37,40`; `menu.html:23,31-36`; `order.html:23,25`.
- Evidence: The home page's visual title is `<div class="hero-title">` and there is no `<h1>`; its section headings are `<h3>`. Menu has `<h1>` followed by six product `<h4>` headings without intervening levels. Order has `<h1>` followed by `<h3>Your order</h3>`. Axe reports `page-has-heading-one` on home and `heading-order` on menu and order.
- Fix guidance: Make the home visual title an `<h1>` and use heading levels that follow the page sections in order; keep styling classes so appearance remains recognizable.
- Must keep working: Product card structure and `.product[data-category]` filtering, plus the order summary and `#order-form`, remain intact.

### A-19 Menu search jumps ahead of the page header in Tab order
- WCAG: 2.4.3 Focus Order (A)
- Severity: Moderate (keyboard navigation starts unexpectedly in the middle of the page)
- Where: `menu.html:24`, the `.search` input.
- Evidence: The input has `tabindex="1"`, which axe reports as `tabindex`. Both keyboard walks show `.search` as stop 1, before the earlier logo and navigation links in the DOM.
- Fix guidance: Remove the positive tabindex and let the search input follow the page navigation in source order.
- Must keep working: `.search` continues to filter `.product[data-category]` cards by text.

### A-20 Current navigation page is indicated by colour alone
- WCAG: 1.4.1 Use of Color (A)
- Severity: Moderate (current-page location is not available to users who cannot distinguish the colours)
- Where: One `.nav a.current` link on each of `index.html`, `menu.html` and `order.html`.
- Evidence: `css/style.css:11-12` changes only the link colour for `.current`; each page's current link has the class but no `aria-current="page"` or non-colour visual marker. Axe also finds that gold current-page colour low in contrast (A-10).
- Fix guidance: Add `aria-current="page"` to the active link and a visible non-colour cue such as an underline or border.
- Must keep working: The links still navigate between Home, Menu and Order ahead; `.nav` still opens on mobile.

### A-21 Home page has no document language
- WCAG: 3.1.1 Language of Page (A)
- Severity: Moderate (screen readers may choose the wrong pronunciation rules)
- Where: `index.html:2`, the root `<html>` element.
- Evidence: It is `<html>` with no `lang`; axe reports `html-has-lang` for home. `menu.html` and `order.html` already have `lang="en"`.
- Fix guidance: Set the home root to `<html lang="en">`.
- Must keep working: Home page content and navigation remain unchanged.

### A-22 Map iframe has no accessible title
- WCAG: 4.1.2 Name, Role, Value (A)
- Severity: Moderate (a screen-reader user cannot identify the frame before entering it)
- Where: `index.html:54`, the only `<iframe>`.
- Evidence: The iframe has `srcdoc` containing the address but no `title`; axe reports `frame-title` for that element.
- Fix guidance: Add a concise title such as “Map and address for Harbor & Pine Bakery.”
- Must keep working: The map/address frame continues to show the Wharf Street address.

## Manual pass record

“Fail” here means the listed barrier was observed on that page. It does not claim that every instance of the criterion fails.

| Required check | index.html | menu.html | order.html |
| --- | --- | --- | --- |
| 1.1.1 Image alternatives/decorative images | Fail: A-09, A-16 | Fail: A-09, A-16 | Fail: A-09 |
| 1.3.1 Headings, lists, landmarks, labels | Fail: A-04, A-17, A-18 | Fail: A-04, A-17, A-18 | Fail: A-04, A-17, A-18; order summary list is real `<ul>` |
| 1.4.1 Information shown by colour alone | Fail: A-20 | Fail: A-06, A-20 | Fail: A-03, A-20; required asterisks also have a text explanation |
| 2.1.1 / 2.1.2 Keyboard use and traps | Fail: A-14 | Fail: A-01, A-05, A-06 | Fail: A-02; no keyboard trap observed in tested states |
| 2.2.2 Motion over five seconds | Fail: A-15 | Pass: no continuing animation or update in the page code | Pass: no continuing animation or update in the page code |
| 2.4.3 / 2.4.7 Focus order, visibility, popup focus | Fail: A-07 | Fail: A-05, A-07, A-19 | Fail: A-07 |
| 3.3.1 / 3.3.2 Field labels and errors | Fail: A-04 | Fail: A-04 | Fail: A-02, A-03, A-04 |
| 4.1.2 Custom control role, name and state | Fail: A-08, A-09, A-14, A-22 | Fail: A-01, A-05, A-06, A-08, A-09 | Fail: A-02, A-04, A-08, A-09 |
| 4.1.3 Status announcements | Fail: A-12 | Fail: A-12 | Fail: A-12 |

The keyboard helper's “Clickable but never reached” list also included native footer links on home and order. Its early stop is caused by repeated short descriptions for different links/date-input segments. A separate full Tab trace reached the Instagram, Facebook and privacy anchors on both pages, so those entries were not reported as keyboard barriers. Their missing link names are covered by A-09.

## Not tested / needs a human

- Real screen-reader speech and navigation with users, including announcements from the popup, form and status messages after fixes.
- Whether the chosen image descriptions and the page's wording convey the intended meaning to bakery customers.
- Visual review of text laid over changing carousel images, which the automated colour checker did not assess.
- Touch exploration, zoom/reflow and operation with assistive technology on actual mobile devices after fixes.
