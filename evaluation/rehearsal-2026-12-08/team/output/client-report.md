# Accessibility report: Harbor & Pine Bakery

## Summary
We checked your home, menu and order pages with an automated scanner, keyboard-only use, and a code read-through. We found and fixed 19 barriers. The scanner flagged 73 problems against the standard accessibility rules (WCAG) and 39 smaller "best practice" issues before; it now reports 0 and 0 on these 3 pages. Most important: keyboard and screen-reader users can now use the "Add to order" buttons, choose a pickup time and place an order. This is not a guarantee: automated tools do not catch everything.

## What we fixed

**Ordering**
- "Add to order" buttons are real buttons that work with the keyboard and are built for screen readers to announce [2.1.1, 4.1.2].
- The pickup time picker is a standard, labelled dropdown that works with the keyboard [2.1.1, 4.1.2].
- Every order form field has a visible label, not just a hint inside the box [1.3.1, 3.3.2].
- Form mistakes show a written "Error: ..." message by the field and in a summary, not just a red border [1.4.1, 3.3.1].
- Adding an item, a successful order and the newsletter sign-up are now set up to be announced by screen readers (not yet tested with a real one) [4.1.3].

**Menu**
- Filter buttons (All, Breads, Pastries) work with the keyboard and show which is selected [2.1.1, 4.1.2].
- The allergen pop-up opens from the keyboard, keeps focus inside, closes with Escape, and returns you to where you were [2.1.1, 2.4.3].

**Navigation**
- A "Skip to main content" link, page sections, headings, a named mobile menu button and working pinch-zoom [2.4.1, 1.3.1, 4.1.2, 1.4.4].
- The current page is marked with an underline as well as colour [1.4.1].
- Links have clear names (logo, Instagram, Facebook, cart, "Read more about ..."); we removed a "Click here" link that went nowhere [2.4.4].
- The outline showing keyboard users which link or button they are on is back [2.4.7].

**Home page slideshow**
- It has a Pause button, stops on hover or when tabbed into, and its arrows are named buttons [2.2.2, 2.1.1].

**Images**
- The logo has a proper description. Decorative pictures are marked so screen readers skip them [1.1.1].

**Colours**
- Pale gold and grey text, and white text on gold buttons, were too faint. We darkened them slightly and kept your look [1.4.3].

## How we checked it
- **Automated scan (axe-core):** 73 rule violations and 39 best-practice issues before; 0 and 0 after, on all 3 pages.
- **Keyboard testing:** we pressed Tab through every page on desktop and mobile. Nothing clickable is skipped, and the focus outline is visible (apart from the browser's own date field).
- **Independent review by a second AI:** it sent the first round of fixes back (a map frame created an invisible stop when tabbing) and approved the second: sent back 1 time, checked 2 times.
- **"Site still works" tests:** 10 of 10 pass (filters, search, cart, pop-up, slideshow, order form, mobile menu, newsletter).

## What still needs a person
- **Test with real screen-reader users** (NVDA, JAWS, VoiceOver, TalkBack). We tested code and tools, not spoken output. Check that a successful order is announced once and clearly.
- **Small known issue:** for about a second after you press "Add to order", the button shows "Added!" while a screen reader still calls it "Add to order". Worth fixing at the next update.
- **Photos:** current pictures are placeholders. When you add real photos, add descriptions (alt text) and check captions stay readable.
- **Not yet tested:** 200%/400% zoom, small phones, and the date field with assistive technology.
- **Privacy policy:** we removed a dead link. If you have a policy, it needs a page and a link.

## Keeping it accessible
1. Give every new photo a short description (or leave it empty if purely decoration).
2. Never use colour alone, such as "red means error". Add words or a symbol.
3. Each month, try your site with just Tab and Enter. If you can't see where you are, tell your developer.
4. Use real headings and buttons for new content, and give every form field a visible label.
