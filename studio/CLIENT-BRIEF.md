# Client brief: Harbor & Pine Bakery

**Client:** Harbor & Pine Bakery, a small bakery in a harbor town (fictional). Three-page static site: `client-site/` (`index.html`, `menu.html`, `order.html`, shared `css/style.css` and `js/site.js`).

**What they asked for (in the owner's words):**
> "A customer told us she couldn't place an order with her screen reader and couldn't even get to the 'Add to order' buttons with her keyboard. We want the site to be usable by everyone. Please check it, fix what you can, and tell us in plain English what you changed and what we still need to do."

**Deliverables**
1. A fixed copy of the site (never edit `client-site/`; the team works in `work/site/`).
2. A plain-English client report.

**Do not break (the client's normal-use behaviours).** `tools/smoke.js` tests these, and every fix must keep them passing:
- Menu filters (`.filters [data-filter]`), menu search (`.search`), product cards (`.product[data-category]`).
- "Add to order" controls (`.add-btn` with `data-name` and `data-price`) and the cart count (`#cart-count`).
- Allergen popup: trigger `.allergen-link`, popup container `#allergen-modal`, close control `#allergen-modal .close`.
- Carousel (`.carousel .slide`, `.carousel .next`, `.carousel .prev`).
- Order form `#order-form` with fields named `name`, `email`, `phone`, `pickup_date`, `pickup_time`; success message `#order-success` containing "Thanks". The pickup time may stay a custom widget (`[data-pickup-time]`) or become a native `<select name="pickup_time">`.
- Mobile menu button `.burger` toggling `.nav`. Newsletter form `.newsletter`.
You may change the element type (for example `div` to `button`) as long as these classes, IDs and names stay.

**Brand:** dark green `#2f4a3a` and warm gold. Contrast fixes may darken or adjust shades but should keep the look recognizably the same.

**Honesty rule for everything we send the client:** never say the site is "compliant", "ADA compliant", "certified" or "100% accessible". Automated tools catch only part of real problems. Say what was tested and what still needs human testing.
