# Accessibility report: Harbor & Pine Bakery website

## Summary

We checked your three pages at desktop and mobile sizes for barriers facing keyboard and screen-reader users (screen readers read the page aloud), and found and fixed 22. An automated scan first flagged 73 spots against the WCAG guidelines (the international accessibility standard) plus 39 best-practice spots; one barrier is often flagged on several elements or screen sizes. It now flags 0 of each on these 3 pages, though automated tools do not catch everything. Most importantly, every step of ordering now works by keyboard alone, which your customer could not do.

## What we fixed

**Ordering**
- "Add to order" buttons now work by keyboard, and each is labelled with its product (2.1.1, 4.1.2).
- Pickup time is now a standard, labelled drop-down list that works by keyboard (2.1.1, 3.3.2).
- A missing or wrong field now gets a written message beside it, and the page takes you straight to the first problem field; before, only a red border showed (1.4.1, 3.3.1).
- "Item added", "Subscribed!" and the order confirmation are now marked as messages for screen readers to announce (4.1.3).

**Menu**
- The Breads / Pastries / All filters work by keyboard, and the selected one shows a tick and border, not just colour (2.1.1, 1.4.1).
- The allergen popup can be opened, read and closed (including with Esc) by keyboard (2.1.1, 2.4.3).
- The search box no longer jumps ahead of the page header when you press Tab (2.4.3).

**Navigation**
- A clear outline now shows where you are as you press Tab (2.4.7).
- The mobile menu button is named "Menu" and reports whether it is open (4.1.2).
- The logo, cart and social links now have names, such as "Your order, 2 items" (2.4.4).
- The current page is underlined, not just coloured (1.4.1).
- Page regions and headings are now marked in order, for screen readers to jump between (1.3.1).
- The slideshow has keyboard arrows and a Pause button (2.1.1, 2.2.2).
- The setting that blocked zooming on phones is removed (1.4.4).

**Forms**
- Every field (newsletter, search, order form) has a visible label, and required fields are marked in the code (1.3.1, 3.3.2).

**Images**
- Photos no longer carry file names like "IMG_2041.jpg" as descriptions; each sits beside a caption or heading naming it, so it is marked to be skipped (1.1.1).
- The map has a title, and the home page is marked as English (4.1.2, 3.1.1).

**Colours**
- Pale text, prices and white-on-gold buttons were darkened, keeping your green and gold (1.4.3).

## How we checked it

- **Automated scan (axe-core)** of all 3 pages at both sizes: 73 flagged spots before, 0 after.
- **Keyboard testing** on every page at both sizes: every button and link can be reached with Tab and shows an outline.
- **Independent review** by a second AI, which sent the work back once (the form accepted "dana@" as an email). That was fixed and approved.
- **10 "site still works" tests** all pass.

## What still needs a person

- **Real screen-reader users.** Nobody has used the site with an actual screen reader, so completing an order that way, and hearing the messages, is untested.
- **Zooming to 200–400%** and testing on real phones and tablets.
- **Slideshow captions.** White captions over the photos were not checked for readability; tools cannot measure text on pictures.
- **Your judgement:** do the darker colours still feel like your brand? The form accepts any email the browser accepts, including "dana@example"; we can make this stricter.
- **New content.** Check each new photo, product or page.

## Keeping it accessible

1. **New photos:** if a photo shows something the text doesn't, add a short description (alt text, read out in place of the image).
2. **Don't use colour alone:** if red means "sold out", also write "Sold out".
3. **Press Tab through the page** after any change: you should reach and use everything.
4. **Keep text dark:** avoid pale grey, or white on light gold.
5. **No moving content without a pause button**, and don't turn phone zoom back off.
