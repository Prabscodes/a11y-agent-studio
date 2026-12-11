# Harbor & Pine Bakery: website accessibility report

**Date:** 9 December 2026
**Pages checked:** Home, Menu, Order ahead

## The short version

Your customer was right. On the old site, someone using only a keyboard could not reach any "Add to order" button, any "Allergens" link, or the Breads / Pastries filters. Pressing Tab skipped straight past them. A screen reader user also could not reliably fill in the order form, because several boxes had no spoken name and the pickup-time picker could not be used without a mouse.

We fixed this. On the fixed copy, a keyboard user can now browse the menu, add items, check allergens, fill in the order form and place an order. We tested each of those steps with the keyboard only. The site looks almost the same as before.

This was not a full test with real screen readers, so please read "What still needs doing" below.

## What was wrong, and what we changed

### Ordering (the main problem)

| What was wrong | What we changed |
|---|---|
| "Add to order", "Allergens" and the filter buttons only worked with a mouse. Tab skipped them. | They are now real buttons. Tab reaches them, and Enter or Space presses them. |
| Every button just said "Add to order", so a screen reader user could not tell which loaf it was for. | Each button now also tells screen readers the item name, for example "Add to order: Country sourdough". Sighted visitors see the same text as before. |
| Nothing told a screen reader user that an item had been added. | The site now quietly announces, for example, "Harbor baguette added. 2 items in your order." |
| The allergen popup could not be closed by keyboard, and keyboard focus stayed behind it on the page. | Focus now moves into the popup. Tab stays inside it. Escape or the × button closes it, and focus goes back to the button you pressed. |
| The order form's Name, Email and Phone boxes had no spoken label, and some labels disappeared once you started typing. | Every box now has a visible label above it that screen readers read out. |
| The pickup-time picker was a custom mouse-only widget. | It is now a standard dropdown, which works with keyboard, screen readers and phones. |
| If you missed a field, the only sign was a thin red border. | A written message now appears under each missed field (for example "Please choose a pickup time"), and the cursor jumps to the first one. |
| The "Thanks" message could appear without a screen reader noticing. | The cursor moves to the "Thanks" message so it is read out. |

### Seeing and reading

| What was wrong | What we changed |
|---|---|
| You could not see where the keyboard cursor was: the site had switched off the focus outline everywhere. | A clear dark-green outline now shows which link or button is selected. |
| A lot of text was too pale to read easily: grey descriptions, gold prices, the footer, and white text on the gold buttons. | We darkened these shades. The buttons now have dark green text on the same gold. The brand colours are the same family, just a little deeper. |
| The slideshow captions were white text straight on the photos. | Captions now sit on a dark green strip. |
| The site blocked pinch-to-zoom on phones. | Zoom now works. |

### Finding your way around

| What was wrong | What we changed |
|---|---|
| The logo, cart icon, Instagram and Facebook links had no spoken name. | They now say "Harbor & Pine Bakery, home", "Your order, items: 2", "Harbor & Pine on Instagram", and so on. |
| The phone menu button (the three lines) had no name and did not say if it was open. | It is now called "Menu" and tells screen readers whether it is open or closed. |
| Headings were out of order, and the home page had no main heading. | Headings now follow a sensible order, which lets screen reader users jump between sections. |
| There was no quick way to skip the top menu. | A "Skip to main content" link appears when you first press Tab. |
| Links said "Click here" and "Read more" with no context. | They now say "Privacy policy" and "Read more about the dark harbor rye". |
| The home page did not say it was in English, so screen readers might use the wrong voice. | Fixed. |
| Menu search and filters changed the list without telling screen reader users. | The site now announces, for example, "Showing 3 of 6 items." |

### Slideshow

The home page slideshow moved on its own every 4 seconds, with no way to stop it. That is hard for people who read slowly or are distracted by motion. It now has a **Pause slideshow** button. It also stops while someone is hovering over it or tabbing through it. It does not move at all for visitors who have set their phone or computer to reduce motion. The arrows are now real buttons with the names "Previous slide" and "Next slide".

## What you will notice visually

- Button text is dark green instead of white.
- Grey and gold text is a little darker.
- The current page in the top menu is underlined.
- There is a small "Pause slideshow" button on the slideshow.
- Pickup time is a standard dropdown.
- Order form labels always show above each box.

Everything else (layout, fonts, photos, colours) is unchanged.

## How we tested

1. **Automated scan** of all three pages, on desktop and phone sizes. We used axe-core, a widely used checker. The old site had **73** problems against the accessibility guidelines plus 39 smaller best-practice issues. The fixed site has **0** of either. Automated scanners only catch part of real-world problems, so this is a starting point, not a guarantee.
2. **Keyboard-only walk-through** of each page. On the old menu page, Tab reached only 9 things and skipped 15 clickable items. On the fixed page, Tab reaches all 25, in a sensible order, and you can see where you are at each step.
3. **Keyboard-only ordering:** add two items, filter the menu, open and close the allergen popup, submit an incomplete form, then a complete one. All 15 of these checks passed.
4. **Everyday-use tests:** the 10 checks that make sure nothing broke for normal visitors (filters, search, cart count, allergens, slideshow, order form, phone menu, newsletter). All 10 pass, before and after.

Records of these runs are in `output/audit-before.txt`, `output/audit-after.txt` and `output/smoke-after.txt`.

## What still needs doing

These need a person, or a decision from you. We could not fully handle them ourselves.

1. **Test with a real screen reader user.** Our checks simulate keyboard use and inspect what screen readers are told. They are not the same as a person ordering with NVDA, JAWS or VoiceOver. We suggest asking the customer who reported the problem (if she is willing) or a disabled-user tester to try placing an order. Also test on an iPhone with VoiceOver.
2. **Describe your real photos.** The site currently uses placeholder drawings, so we left them silent for screen readers. The product names already sit right next to them. When you add real photos, any picture that shows something the text does not should get a short description.
3. **The privacy policy link goes nowhere.** It points to "#". Please give us the page or link to use.
4. **Orders do not seem to be sent anywhere.** As far as we can see in the site's code, the order form only shows the "Thanks" message on the visitor's screen. We found no code that sends the order to you. Please check how orders actually reach the bakery. If they do not, this matters for every customer, not just disabled customers.
5. **Small form rules you may want to tighten:**
   - The form accepts an order when the basket is empty.
   - The email check only looks for an "@".
   - The Market Hall stall says "Sat only", but any date can be chosen.
   - The newsletter sign-up accepts an empty box.

   We did not change these, because they are business decisions rather than accessibility fixes.
6. **Keep it up.** New pages, menu items or a new website theme can bring these problems back. Before publishing changes, try using the page with only the Tab and Enter keys.

## Where the files are

- Fixed site: `work/site/` (the original in `client-site/` is untouched)
- This report: `output/report.md`
