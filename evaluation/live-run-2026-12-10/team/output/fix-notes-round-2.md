# Fix notes — round 2

Fixer: Claude Code. Date: 2026-12-10. Input: `output/review-round-1.md` (VERDICT: REJECT, one required item R1). Only `work/site/js/site.js` changed this round. `client-site/` was not touched.

## Status

| ID | Status | Files changed | What changed |
| --- | --- | --- | --- |
| R1 (A-03) | Fixed | js/site.js (line 126) | The email check now also uses the browser's own validity state. A malformed address shows the email error when `email.validity.typeMismatch` is true **or** the old "no `@` after the first character" test fails. Before, only the old test was used. Everything that follows was already in place from round 1: visible error text, `aria-describedby="email-error"`, `aria-invalid="true"`, focus on the first invalid field, and no success message. |

All other findings (A-01 to A-22 except A-03) were marked Verified in review round 1. No changes were made to them.

## Recheck of R1

A Playwright script in my scratch folder (not part of the deliverable) filled the other four fields with valid values, set the email, pressed Place order and read the result:

| Email entered | Browser `checkValidity()` | Error text | `aria-invalid` | `aria-describedby` | Focus | Success shown |
| --- | --- | --- | --- | --- | --- | --- |
| `dana@` | false | "Please enter a valid email address, like name@example.com." | true | email-error | #email | no |
| `dana` | false | same | true | email-error | #email | no |
| `@example.com` | false | same | true | email-error | #email | no |
| `dana@ex ample.com` | false | same | true | email-error | #email | no |
| (empty) | false | "Please enter your email address." | true | email-error | #email | no |
| `dana@example.com` | true | (none) | none | none | — | yes ("Thanks") |
| `dana@example` | true | (none) | none | none | — | yes |

Note on `dana@example`: the browser's email rule, which follows the HTML standard, accepts an address without a dot after the `@`. So the form now accepts exactly what the browser itself calls valid. Requiring a dot would be a stricter, custom rule. I did not add one, because R1 asked for the validity state "or an equivalent" check. If the client wants that stricter rule, it is a one-line change.

## Final tool runs

`node tools/smoke.js work/site`:
```
10/10 normal-use tests pass
```

`node tools/audit.js work/site`:
```
axe scan of work/site (3 pages x desktop+mobile)
WCAG A/AA violations: 0   best-practice issues: 0
```

`node tools/keyboard-walk.js work/site order.html` and `--mobile`: 0 stops with `focus-indicator=NO`, "Clickable but never reached by Tab (0)" at both widths.

`diff -ruq client-site work/site`: the same five files as in round 1 (three HTML pages, `css/style.css`, `js/site.js`).

## Not verified
Same as round 1. Not tested: real screen reader speech, 200–400% zoom, physical mobile devices, and contrast of the white carousel captions over the artwork. These still need a human tester.
