# Fix notes, round 1

Edited only `work/site/` (index.html, menu.html, order.html, css/style.css, js/site.js). `client-site/` untouched. All hooks in CLIENT-BRIEF kept (classes, IDs, names, data- attributes). Pickup time became a native `<select name="pickup_time" id="pickup_time">`; `[data-pickup-time]` was dropped, as the brief allows.

| ID | Status | Files | What changed |
|----|--------|-------|--------------|
| A-01 | Fixed | menu.html, style.css | 6 `.add-btn` are now `<button type="button">` with `aria-label="Add to order: <name>"` (keeps the visible words in the name); styling reset. |
| A-02 | Fixed | order.html, site.js, style.css | Custom dropdown replaced by native labelled `<select>`; old dropdown JS/CSS removed. |
| A-03 | Fixed | order.html, menu.html, index.html | `for`/`id` labels for name, email, phone, date, time, location; visually hidden labels for menu search and newsletter; `autocomplete` name/email/tel; `aria-required`; "*" is decorative with "(required)" in hidden text. |
| A-04 | Fixed | menu.html, site.js, style.css | Triggers are buttons ("Allergens for <name>"); modal has `role="dialog" aria-modal aria-labelledby`; `.close` is a named button; focus moves in, Tab is contained, Esc and backdrop click close, focus returns to the trigger. |
| A-05 | Fixed | menu.html, site.js | Filter tabs are buttons with `aria-pressed`, in a labelled group; result count announced. |
| A-06 | Fixed | order.html, site.js, style.css | Per-field "Error: ..." text linked by `aria-describedby`, `aria-invalid`, error summary with links, focus moves to first invalid field; stricter email check (needs a dot after @); red border kept as extra cue. |
| A-07 | Fixed (needs screen-reader check) | all pages, site.js | Global `role="status"` region: add-to-order, filter/search counts; `role="status"` on `#order-success` and `.nl-msg`; cart link reads "Order: N items". |
| A-08 | Fixed | style.css | Removed `*:focus{outline:none}`; added 3px green `:focus-visible` outline. |
| A-09 | Fixed | index.html, site.js, style.css | Pause/Play button; rotation stops on hover/focus and when prefers-reduced-motion; arrows are named buttons; inactive slides `aria-hidden` and `visibility:hidden`; carousel region/slide roles; caption given dark backing. |
| A-10 | Fixed | all pages, site.js | Burger: `aria-label="Menu"`, `aria-controls="site-nav"`, `aria-expanded` toggled, Esc closes. |
| A-11 | Partly fixed | all pages | Logo alt "Harbor & Pine Bakery"; cart icon, product and card images and hero slides `alt=""` (names/captions are adjacent text). I did not judge what the pictures show; the client should decide if the hero photos deserve descriptions. |
| A-12 | Partly fixed | all pages | Social links named, SVGs hidden; "Read more about <name>"; cart link named. Footer "Click here" link pointed to `#`, so I removed the link and left "© 2026 Harbor & Pine Bakery." The client must supply a privacy policy page and link it. |
| A-13 | Fixed (axe) | style.css | Gold buttons/count badge now dark green text on gold; muted `#6b5f4b`, price/current `#7a5c1e`, tagline/tabs/allergen `#595959`, footer `#6b5f4b`, success text `#2f4a3a`, `.req` `#b3341f`; input borders `#8a8272`. Carousel caption contrast over images still needs a human look. |
| A-14 | Fixed | all pages | Removed `maximum-scale=1, user-scalable=no`. |
| A-15 | Fixed | all pages | Skip link, `header`/`nav aria-label="Main"`/`main#main`/`footer`; home hero title is `<h1>`; heading levels h1>h2>h3 on home, menu product names h2, order "Your order" h2. |
| A-16 | Fixed | index.html | `lang="en"`. |
| A-17 | Fixed | menu.html | Removed `tabindex="1"`. |
| A-18 | Fixed | all pages, style.css | `aria-current="page"` plus underline on current link; active filter tab uses `aria-pressed`. |
| A-19 | Fixed | index.html | Map iframe `title="Map: 14 Wharf Street, Port Alder"`. |

Also: page titles now "&amp;"-escaped; home title "Harbor & Pine Bakery".

## Self-check
- Keyboard walks (desktop, all pages; mobile on menu): every stop `focus-indicator=yes` except the map iframe (native frame) and one native date sub-field repeat on order.html (browser date control internals); "Clickable but never reached by Tab (0)" on all pages. Add to order, Allergens, filter tabs, carousel arrows/pause, and the pickup select all now appear in the Tab order. The walker shows the logo link name as empty because it appears not to read `img alt`; axe reports no link-name issue and the alt is present.
- Not verified by me: real screen-reader output, 200%/400% zoom, caption contrast over photos.

```
10/10 normal-use tests pass
WCAG A/AA violations: 0   best-practice issues: 0
```
