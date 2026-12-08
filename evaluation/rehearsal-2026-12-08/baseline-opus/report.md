# Harbor & Pine Bakery: accessibility review and fixes

**Prepared for:** the owner, Harbor & Pine Bakery
**Pages reviewed:** Home, Menu, Order ahead
**Date:** 8 December 2026

## The short version

Your customer was right. On the old site, someone using only a keyboard could not reach the "Add to order" buttons, the menu filters, the allergen popup, or the pickup-time picker. Screen readers also had nothing useful to read for several buttons, images and form fields. So a blind customer, or anyone who can't use a mouse, could not place an order.

We fixed those problems in a new copy of the site. On the updated site you can now **browse the menu, add items, check allergens and place an order with only a keyboard**. Every button and form field also now has a name a screen reader can read out. Everything that worked before still works. We checked this with automated tests of your normal customer actions: filters, search, adding to the order, the allergen popup, the slideshow, the order form, the mobile menu and the newsletter.

This makes the site much more usable, but it does not make it perfect. Please read "What still needs doing" below.

## What we changed, in plain English

### Ordering (the problem your customer reported)
- **"Add to order" buttons are real buttons now.** You can reach them with the Tab key and press them with Enter or Space. A screen reader hears "Add to order: Country sourdough", not just "Add to order" six times. After an item is added, it also hears "Country sourdough added. Your order has 2 items."
- **Menu filters (All / Breads / Pastries) and "Allergens" are real buttons** that work from the keyboard. Screen readers are told which filter is selected and how many items are showing.
- **The allergen popup works from the keyboard.** When it opens, the cursor moves into it. Tab stays inside the popup until you close it. The Escape key closes it, and you land back where you were. The × close button now has a proper name.
- **The pickup time picker is now a standard dropdown.** The old custom one could only be used with a mouse. The new one works with keyboards, screen readers and phone pickers, and it looks much the same.
- **Every order form field has a visible label.** Email and Phone used to rely on grey hint text that disappears as you type. The "Pickup location" dropdown had no label at all.
- **Error messages are clearer.** If something is missing, a box at the top lists each problem (for example "Please enter your phone number") and links straight to that field. Each field also shows its own message in text, not just a red border. Screen readers announce the errors.
- **The "Thanks! Your order is in" message is announced** to screen reader users, so they know the order went through.

### Seeing and reading the site
- **Text is darker and easier to read.** Light grey and pale gold text on cream failed contrast guidelines and was hard to read. That included descriptions, prices, the tagline, the footer and the "Allergens" links. We darkened those shades. Your green and gold brand look is the same.
- **Buttons are readable.** White text on gold was very hard to read, so gold buttons now use your dark green for their text.
- **People can zoom.** The old site stopped people from pinch-zooming on phones. That is now allowed.
- **You can see where you are on the page.** The old site hid the outline that shows which link or button is selected when you use the keyboard. Now a clear green outline appears.
- **The current page in the menu is underlined**, not just shown in a different colour.

### Images, links and page structure
- **The logo, cart icon and social media icons have text names.** For example: "Harbor & Pine Bakery, home", "Your order, 2 items", "Harbor & Pine on Instagram".
- **Unhelpful image descriptions are gone.** Images were labelled "IMG_2041.jpg", "image" or "photo", or had no label at all. Product and slideshow pictures now count as decoration, because the product name or caption right next to them already says what they are.
- **"Read more" links say what they lead to** for screen readers. "Click here" in the footer now just reads "Privacy policy".
- **Each page now has a proper main heading and sensible heading levels.** Screen reader users often jump around a page by its headings.
- **The site now marks its header, main navigation, main content and footer.** There is also a "Skip to main content" link that appears when you press Tab. These let screen reader and keyboard users skip past the menu.
- **The home page now tells browsers it is in English**, so screen readers use the right voice. The map box has a title too.
- **The menu search box has a label.** We also removed an odd setting that made the cursor jump to the search box before anything else on the page.
- **The newsletter sign-up** has a label for the email box. Its "Subscribed!" message is announced. It now also asks for a valid email instead of accepting a blank box.

### The slideshow on the home page
- The arrows are real buttons with names ("Previous slide", "Next slide").
- We added a **"Pause slideshow" button**. The slideshow also stops while someone hovers over it or is using the keyboard inside it. It doesn't play by itself at all if the visitor's device is set to reduce motion. Moving content that can't be stopped is a problem for people with attention or vestibular conditions. We also slowed it down a little, from 4 to 6 seconds per slide.
- Captions now sit on a dark green band so the white text can be read over any photo.

## How we checked

- **An automated accessibility scanner (axe-core)** checked all three pages at desktop and phone sizes. **Before:** 73 problems against the WCAG A/AA guidelines, plus 39 "best practice" warnings. **After:** the scanner reports none.
- **Keyboard walk-through:** we pressed Tab through every page and checked that each link, button and field can be reached, has a name and shows a visible outline. Nothing that can be clicked was left out of reach.
- **Normal-use tests:** all 10 tests of your everyday customer actions pass, the same as before the changes.
- **Hand checks** of the allergen popup (focus moves in, Escape closes, focus returns), the order form errors, and the mobile menu button.

**Important:** automated scanners catch only part of the real problems. A clean scan does **not** mean the site is fully accessible, and we are not claiming it meets any legal standard. The items below still need real people to test them.

## What still needs doing (your to-do list)

1. **Test with real assistive technology.** Ideally, ask a screen reader user to place a test order, perhaps the customer who contacted you if she is willing. Failing that, have someone try it with VoiceOver on an iPhone or Mac and with NVDA on Windows. We did not test with an actual screen reader.
2. **Use real photos with real descriptions.** The pictures on the site now are simple placeholder drawings. When you add real photos, describe what's in any photo that adds information, such as "Golden croissant cut open to show flaky layers". Purely decorative photos can stay unlabelled.
3. **Add a real privacy policy page.** The "Privacy policy" link currently goes nowhere.
4. **Replace the map placeholder** with a real map, and keep the written address next to it. Many map embeds are hard to use with a keyboard or screen reader.
5. **Check the date picker on phones.** We kept the browser's built-in date field, which usually works well. It behaves a little differently on each phone and browser, so it is worth a quick check on an iPhone and an Android phone.
6. **Keep it up.** Whenever you add products or pages, give every button a clear name, keep text dark enough to read, and make sure everything can be done with the keyboard alone. A quick Tab-key test of any new page catches most problems.
7. **Consider an accessibility statement** on the site. It would say what you have done and how customers can reach you (phone or email) if they still have trouble ordering.

## Where the files are

- Updated site: `work/site/` (same three pages, with updated `css/style.css` and `js/site.js`).
- Your original site in `client-site/` has not been changed.
