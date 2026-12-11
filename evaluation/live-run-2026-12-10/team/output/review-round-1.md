VERDICT: REJECT

# QA review — round 1

The fixed site passes the automated scan and all normal-use smoke tests. One Critical form finding remains partly fixed: an email address that the browser identifies as invalid can still submit an order.

## Results by finding

| ID | Result | Evidence from this review |
| --- | --- | --- |
| A-01 | Verified | `node tools/keyboard-walk.js work/site menu.html` and `--mobile` reached all six named Add buttons; `work/site/menu.html:33-38` uses native buttons. Reviewer keyboard checks activated Enter and Space, and a six-product loop found no cart name/price mismatches (`#cart-count` reached 6). |
| A-02 | Verified | Both order keyboard walks reached `select#pickup_time`; `work/site/order.html:33-38` gives it a label and `required`. Two ArrowDown presses selected `10:00 AM`; a valid submit showed “Thanks.” |
| A-03 | Partly fixed | Empty submit produced five visible, field-linked errors, `aria-invalid="true"`, and focus on `#name` (`work/site/js/site.js:122-140`). An email of `dana@` gave browser `checkValidity() === false`, but the form cleared its error and showed `#order-success`; see R1. |
| A-04 | Verified | Browser inspection found every `label[for]` connected on all three pages and all five order fields marked `required` (`work/site/index.html:44-45`, `menu.html:24-25`, `order.html:28-42`). The keyboard walks reported the resulting field names. |
| A-05 | Verified | Both menu keyboard walks reached all six Allergen buttons. Enter on the rye trigger opened the named dialog with matching text, focused Close, kept Tab and Shift+Tab there, and Esc returned focus to rye; a six-trigger loop found no text or focus mismatches (`work/site/js/site.js:80-107`). |
| A-06 | Verified | The menu keyboard walks reached all three filter buttons. Enter on Breads left three products visible and only Breads `aria-pressed="true"`; computed active style was bold with a gold border and checkmark (`work/site/js/site.js:43-54`, `css/style.css:55-57`). |
| A-07 | Verified | All six `keyboard-walk.js` runs reported `focus-indicator=yes` at every Tab stop and zero unreachable clickable controls; `work/site/css/style.css:4-5` supplies outlines. The map frame also showed a focus indicator in the home walks. |
| A-08 | Verified | Both mobile menu walks named the burger “Menu.” Space toggled `aria-expanded` false → true → false with `.nav` visibility changing in step (`work/site/js/site.js:10-15`). |
| A-09 | Verified | Browser role lookup found the logo link named “Harbor & Pine Bakery home,” cart named “Your order, 0 items,” and both named social links. Per-page DOM inspection found those names on all three pages (`work/site/index.html:12-18,54-56`, same markup in `menu.html` and `order.html`). The keyboard helper omits the logo image alt when printing the link name. |
| A-10 | Verified | `node tools/audit.js work/site` found zero WCAG A/AA violations. Independent colour calculations from `work/site/css/style.css:17,39,47-48,51,55,80` gave 5.48:1 or higher for the changed pale text on its relevant backgrounds. |
| A-11 | Verified | Independent ratios from `work/site/css/style.css:49-50,75` were 5.75:1 for green on gold and 4.66:1 for the Add-button hover colour; axe reported zero contrast violations. |
| A-12 | Verified | Enter/Space on Add changed persistent `#cart-status` to a product-specific message; newsletter submit wrote “Subscribed!” into `[role="status"]`; a valid order displayed “Thanks” inside a persistent status wrapper (`work/site/menu.html:31`, `index.html:47`, `order.html:46`, `js/site.js:74-76,141-144,155-157`). Actual screen-reader speech was not tested. |
| A-13 | Verified | Browser inspection on each page found viewport content `width=device-width, initial-scale=1`, with no scaling restriction (`work/site/index.html:5`, `menu.html:5`, `order.html:5`). |
| A-14 | Verified | Both home keyboard walks reached named Previous/Next buttons. Enter on Next changed active slide 0 → 1; Space on Previous changed it 1 → 0 (`work/site/index.html:27-28`, `js/site.js:38-40`). |
| A-15 | Verified | With focus inside the carousel, the slide stayed at 0 for 4.3 seconds. Pause changed the control text to “Play slideshow” and held slide 0 for another 4.3 seconds after focus left; Play resumed to slide 1. Reduced-motion context started with “Play slideshow” (`work/site/js/site.js:23-37`). |
| A-16 | Verified | Browser inspection found empty alt on all 3 hero and 9 product images. Hero captions and adjacent card headings supply their meaning (`work/site/index.html:24-26,37-39`, `menu.html:33-38`); the inspected hero SVGs are abstract bread shapes with no embedded text. |
| A-17 | Verified | Browser inspection found exactly one header, nav, main and footer on each page (`work/site/index.html:10-23,50-51`, `menu.html:10-22,40-49`, `order.html:10-22,48-49`). |
| A-18 | Verified | Browser heading inspection found home H1 → H2 → H3 sections, menu H1 → six H2 product headings (plus the dialog's H2), and order H1 → H2 (`work/site/index.html:32-42`, `menu.html:23,33-38,44`, `order.html:23-25`). |
| A-19 | Verified | Desktop menu keyboard walk put search at stop 6, after the five header links; per-page DOM inspection found zero positive `tabindex` values (`work/site/menu.html:24-25`). |
| A-20 | Verified | Browser inspection found exactly one `aria-current="page"` link on each page. `work/site/css/style.css:17` adds a visible underline as well as colour. |
| A-21 | Verified | Browser inspection returned `document.documentElement.lang === "en"` on home (`work/site/index.html:2`). |
| A-22 | Verified | Browser inspection returned iframe title “Map and address for Harbor & Pine Bakery”; both home keyboard walks printed that frame name (`work/site/index.html:58`). |

## Tool results and regression check

- `node tools/audit.js work/site`: **0 WCAG A/AA violations**, 0 best-practice issues across three pages at desktop and mobile widths.
- `node tools/smoke.js work/site`: **10/10 passed** (S1–S10).
- `node tools/keyboard-walk.js work/site <page> [--mobile]`: all six page/width combinations had zero unreachable clickable controls and no reported missing focus indicator.
- `diff -ruq client-site work/site` identified only the five edited HTML, CSS and JS files. Source inspection found no `role="button"` substitute, positive `tabindex`, or removed outline. The only `aria-hidden="true"` values are on decorative social SVGs. No additional regression was observed in the smoke tests or targeted interactions.

## Required fix

1. **R1 — Reject invalid email before order success (A-03).** In `work/site/js/site.js:126`, the email test checks only whether `@` appears after the first character. With the other four fields valid and `#email` set to `dana@`, Chromium reports `email.validity.typeMismatch === true` and `email.checkValidity() === false`, yet pressing Place order removes the email error, leaves no `aria-invalid`, and displays “Thanks.” Use the input's validity state (or an equivalent complete check) to distinguish malformed from missing email. A malformed address must show the visible email error, link it with `aria-describedby`, set `aria-invalid="true"`, focus the field, and keep `#order-success` hidden. Recheck `dana@` and a valid address.

## Human follow-up

No real screen reader, 200–400% zoom, or physical mobile device was used in this review. Speech of status messages and contrast of white carousel captions over artwork still need human testing; do not claim those tests were done.
