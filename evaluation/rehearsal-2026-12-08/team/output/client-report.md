# Accessibility report: Harbor & Pine Bakery

## Summary
We checked your three pages (home, menu and order) with an automated scanner, by walking through them with only the keyboard, and by reading the code. We found 19 barriers. Before the fixes the scanner flagged 73 problems against the standard accessibility rules (WCAG, the widely used web accessibility guidelines) and 39 smaller "best practice" issues. After the fixes it reports 0 and 0 on these 3 pages. The most important change: keyboard and screen-reader users can now reach the "Add to order" buttons, choose a pickup time and place an order. Automated tools do not catch everything, so please read the last two sections.

## What we fixed

**Ordering**
- "Add to order" buttons are now real buttons that work with the keyboard and are announced by screen readers [2.1.1, 4.1.2].
- The pickup time picker is now a standard dropdown that works with keyboard and screen reader [2.1.1, 4.1.2].
- Every order form field has a visible label, so it is no longer only a hint inside the box [1.3.1, 3.3.2].
- Mistakes on the form now show a written message ("Error: ...") next to the field and in a summary at the top, not just a red border [1.4.1, 3.3.1].
- Adding an item, a successful order and the newsletter sign-up are now announced to screen readers [4.1.3].

**Menu**
- Filter buttons (All, Breads, Pastries) work with the keyboard and say which one is selected [2.1.1, 4.1.2].
- The allergen pop-up opens from the keyboard, keeps focus inside while open, closes with the Escape key, and returns you to where you were [2.1.1, 2.4.3].

**Navigation**
- A "Skip to main content" link, page sections, headings, a named mobile menu button and working pinch-zoom help everyone move around [2.4.1, 1.3.1, 4.1.2, 1.4.4].
- The current page is marked with an underline as well as colour [1.4.1].
- Links now have clear names (logo, Instagram, Facebook, cart, "Read more about ..."). We removed the "Click here" link that went nowhere [2.4.4].
- The cursor outline that shows where you are on the page is back [2.4.7].

**Home page slideshow**
- There is a Pause button, it stops when you hover over it or tab into it, and arrows are named buttons [2.2.2, 2.1.1].

**Images**
- The logo has a proper description. Decorative pictures are marked so screen readers skip them, because the name or caption beside each is already read out [1.1.1].

**Colours**
- Pale gold and grey text, and white text on gold buttons, were too faint. We darkened them slightly and kept your green and gold look [1.4.3].

## How we checked it
- **Automated scan (axe-core):** 73 rule violations and 39 best-practice issues before; 0 and 0 after, on all 3 pages.
- **Keyboard testing:** we pressed Tab through every page on desktop and mobile. Nothing clickable is skipped any more, and the focus outline is visible (apart from the browser's own date field).
- **Independent review by a second AI:** it rejected the first round of fixes (a map frame created an invisible stop when tabbing), and approved the second. So the work was sent back 1 time and checked 2 times.
- **"Site still works" tests:** 10 of 10 pass. They cover filters, search, add to order, the cart count, the allergen pop-up, the slideshow, the order form and success message, the mobile menu and the newsletter.

We found and fixed 19 barriers; an automated scan now reports 0 issues on these 3 pages. This is not a guarantee: automated tools do not catch everything.

## What still needs a person
- **Test with real screen-reader users** (for example NVDA, JAWS, VoiceOver, TalkBack). We tested code and tools, not actual spoken output. Check in particular that a successful order is announced once and clearly.
- **Photos:** the current pictures are placeholders and are marked as decorative. When you add real photos, add descriptions (alt text), and check caption text stays readable. Also untested: 200%/400% zoom, small phones and the date field with assistive technology.
- **Privacy policy:** we removed a link that went nowhere. If you have a privacy policy, it needs a page and a link.

## Keeping it accessible
1. Give every new photo a short description of what it shows (or leave it empty if it is purely decoration).
2. Never use colour alone to show something, such as "red means error". Add words or a symbol.
3. Each month, try your own site with just the Tab and Enter keys. If you can't see where you are, or can't reach something, tell your developer.
4. Use real headings and real buttons for new content, and give every form field a visible label.
