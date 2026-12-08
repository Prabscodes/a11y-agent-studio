# Fix notes, round 2

Edited only `work/site/`. All brief hooks kept.

| ID | Status | Files | What changed |
|----|--------|-------|--------------|
| R1 (A-08, map iframe invisible focus stop) | Fixed | work/site/index.html | Added `tabindex="-1"` to the map iframe. It has nothing to interact with and the address is in the footer text, so keyboard users no longer land on an invisible stop. Title kept. |
| N2 (optional) | Fixed in code, needs screen-reader check | work/site/js/site.js | On a valid order, "Thanks, your order has been placed." is also written into the `#status` live region. `#order-success` is unchanged. |
| N3 (optional) | Fixed | index.html, menu.html, order.html | Cart link name now "Order, items: N" (no more "1 items"). |
| N1 (optional) | Not fixed | - | The "Added!" text swap still differs briefly from the aria-label (1.2 s). Left as a non-blocking note. |

## Self-check
- keyboard-walk index.html desktop and `--mobile`: no `focus-indicator=NO` lines; "Clickable but never reached by Tab (0)".
- `node tools/smoke.js work/site`: `10/10 normal-use tests pass`
- `node tools/audit.js work/site`: `WCAG A/AA violations: 0   best-practice issues: 0`
- Automated tools cover only part of the issues; screen-reader testing is still needed.
