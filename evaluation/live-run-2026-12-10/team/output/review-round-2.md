VERDICT: APPROVE

# QA review — round 2

The round 1 email rejection is resolved. The automated scan has zero WCAG A/AA violations, all 10 normal-use smoke tests pass, and every Critical and Serious finding below is verified.

## Results by finding

| ID | Result | Evidence produced in round 2 |
| --- | --- | --- |
| A-01 | Verified | Both `keyboard-walk.js work/site menu.html` runs reached six named Add buttons. Reviewer Enter/Space activation of all six stored the matching `data-name` and `data-price`, with cart count 6 and no mismatches (`work/site/menu.html:33-38`, `js/site.js:65-77`). |
| A-02 | Verified | Desktop and mobile order walks reached the labelled native `select#pickup_time`; two ArrowDown presses selected `10:00 AM` (`work/site/order.html:33-38`). |
| A-03 | Verified | Empty submit produced five visible field-specific errors, all linked through `aria-describedby`, all with `aria-invalid="true"`, and focus on `#name`. `dana@` gave native `typeMismatch=true`, showed the malformed-email error linked to `#email`, focused email and blocked success; correction to `dana@example.com` cleared the error and showed “Thanks” (`work/site/js/site.js:122-145`). |
| A-04 | Verified | Current-page DOM inspection found every `label[for]` connected across the three pages and the five order fields marked `required`; all relevant field names appeared in the keyboard walks (`work/site/index.html:44-45`, `menu.html:24-25`, `order.html:28-42`). |
| A-05 | Verified | Both menu walks reached six Allergen buttons. Enter on each opened matching allergen text, Escape closed it and returned focus to its trigger; no six-item loop mismatches. The rye dialog focused Close, and Tab/Shift+Tab stayed there (`work/site/js/site.js:80-107`). |
| A-06 | Verified | Enter on Breads left three products visible and only Breads pressed; computed `::before` content was a checkmark. Both menu walks reached all three buttons (`work/site/js/site.js:43-54`, `css/style.css:55-57`). |
| A-07 | Verified | All six desktop/mobile keyboard walks reported `focus-indicator=yes` at every stop and zero unreachable clickable controls. The positive outline and carousel ring are in `work/site/css/style.css:4-5`. |
| A-08 | Verified | Mobile Space activation toggled the burger's `aria-expanded` false → true → false with nav visibility in step; mobile walks named it “Menu” (`work/site/js/site.js:10-15`). |
| A-09 | Verified | Browser role lookup on menu found one named home logo, cart and each social link; the corresponding names and decorative bag alt are present on all three pages (`work/site/index.html:12-18,54-56`, `menu.html:12-18,52-54`, `order.html:12-18,52-54`). The walk helper does not include image alt when printing the logo link name. |
| A-10 | Verified | Independent ratios from current `work/site/css/style.css:17,39,47-48,51,55,80` were at least 5.48:1 for the changed pale text; axe found zero contrast violations. |
| A-11 | Verified | Independent calculation from `work/site/css/style.css:49-50,75` gave 5.75:1 for green on gold and 4.66:1 for Add-button hover; axe found zero contrast violations. |
| A-12 | Verified | Six Add activations updated persistent `#cart-status` with product-specific text; newsletter submit wrote “Subscribed!” in `[role="status"]`; a valid order showed “Thanks” inside a status wrapper (`work/site/menu.html:31`, `index.html:47`, `order.html:46`, `js/site.js:74-76,141-144,155-157`). Actual screen-reader speech remains untested. |
| A-13 | Verified | Browser inspection on all three pages returned viewport `width=device-width, initial-scale=1` without a scaling restriction (`work/site/index.html:5`, `menu.html:5`, `order.html:5`). |
| A-14 | Verified | Both home walks reached named arrows; Enter on Next changed active slide 0 → 1, and Space on Previous changed it 1 → 0 (`work/site/index.html:27-28`, `js/site.js:38-40`). |
| A-15 | Verified | Focus in the carousel held slide 0 for 4.3 seconds; Pause held it for another 4.3 seconds after focus left; Play advanced it to slide 1. Reduced-motion context started with “Play slideshow” (`work/site/js/site.js:23-37`). |
| A-16 | Verified | Current-page DOM inspection found empty alt on all three hero and nine product images. Hero captions and adjacent product headings carry the content; the hero SVGs contain abstract bread shapes without text (`work/site/index.html:24-26,37-39`, `menu.html:33-38`). |
| A-17 | Verified | Current-page DOM inspection found exactly one header, nav, main and footer on each page (`work/site/index.html:10-23,50-51`, `menu.html:10-22,40-49`, `order.html:10-22,48-49`). |
| A-18 | Verified | Current heading inspection found home H1/H2/H3 hierarchy, menu H1 with six H2 product headings plus the dialog H2, and order H1/H2 (`work/site/index.html:32-42`, `menu.html:23,33-38,44`, `order.html:23-25`). |
| A-19 | Verified | Desktop menu walk placed search at Tab stop 6 after the header links; current-page DOM inspection found zero positive `tabindex` values (`work/site/menu.html:24-25`). |
| A-20 | Verified | Current-page DOM inspection found exactly one `aria-current="page"` link per page; `work/site/css/style.css:17` adds an underline as a visible non-colour cue. |
| A-21 | Verified | Browser inspection returned home document language `en` (`work/site/index.html:2`). |
| A-22 | Verified | Browser inspection returned the iframe title “Map and address for Harbor & Pine Bakery”; both home walks printed that frame name (`work/site/index.html:58`). |

## Previous rejection

**R1 (A-03) resolved.** For `dana@`, Chromium returned `checkValidity()=false` and `typeMismatch=true`; the page showed “Please enter a valid email address, like name@example.com.”, set `aria-invalid="true"` and `aria-describedby="email-error"`, focused email and kept success hidden. The same happened for `dana`, `@example.com` and `dana@ex ample.com`. An empty email got the distinct missing-value message. `dana@example.com` submitted successfully. These are direct browser checks of the current code at `work/site/js/site.js:125-143`.

## Tool results and regression check

- `node tools/audit.js work/site`: **0 WCAG A/AA violations**, 0 best-practice issues across three pages at desktop and mobile widths.
- `node tools/smoke.js work/site`: **10/10 passed** (S1–S10).
- Six `node tools/keyboard-walk.js work/site <page> [--mobile]` runs: **0 unreachable clickable controls** and no reported missing focus indicator.
- `diff -ru client-site work/site` identified changes in the three HTML pages, `css/style.css` and `js/site.js`. Current source and browser checks found no new regression. No positive `tabindex`, fake `role="button"`, or removed focus outline was found; `aria-hidden="true"` is limited to decorative social SVGs.

## Human follow-up

Real screen-reader speech, 200–400% zoom, physical mobile devices, and contrast of white carousel captions over artwork were not tested. Those checks still need a person before making broader accessibility claims.
