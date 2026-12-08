# Harbor & Pine Bakery: website accessibility report

## The short version
You told us a customer could not place an order with her screen reader and could not reach the "Add to order" buttons with her keyboard. She was right. Those buttons were not real buttons, so the keyboard could not get to them and a screen reader did not announce them. The order form also had fields with no proper labels. We found and fixed these problems, plus many smaller ones. The fixed site is in `work/site/`. Your original in `client-site/` is untouched.

This does not mean the site is perfect or "fully accessible". See "What we tested" and "What you still need to do" below.

## What was wrong, and what we changed

### Keyboard use
- **"Add to order", the menu filters (All / Breads / Pastries), the "Allergens" links, the slideshow arrows and the popup close button** were plain text boxes with click handlers. Keyboard users could not reach or press them. They are now real buttons. They look the same and work the same with a mouse.
- **No visible focus.** The site hid the outline that shows where the keyboard is. We restored a clear blue outline on everything you can tab to.
- **Search box:** it had a setting that forced it to be first in the tab order. We removed it so Tab follows the page's natural order.
- **"Skip to main content" link** added, so keyboard users don't have to tab through the menu on every page.
- **Small tap targets** (buttons, filters, close) are now at least about 44 pixels tall.

### Screen readers
- **Order form:** every field now has a proper label. Email and phone used to have only grey placeholder text, which disappears when you type. The custom "Pickup time" dropdown was built from plain boxes. We replaced it with a standard dropdown list that works with keyboard and screen readers. Still the same times: 8:00 AM, 10:00 AM, 12:00 PM, 2:00 PM.
- **Form errors:** if something is missing, the page now says which fields need fixing, in words. It moves you to the first problem. Before, a field only got a red border, and people who cannot see color got no message at all.
- **Allergen popup:** it is now a proper dialog. When it opens, focus moves into it and a screen reader announces it. The Escape key and clicking outside the box both close it. Focus returns to the Allergens button you used.
- **Announcements:** adding an item, filtering and searching the menu now tell screen reader users what happened, for example "Dark harbor rye added to your order. 1 item in order."
- **Menu button on phones:** it now has a name and tells a screen reader whether the menu is open or closed. Escape closes it.
- **Page structure:** pages now have a language set, descriptive titles, a real header, nav, main and footer, and a proper heading order (the home page had no main heading). The current page is marked in the navigation.
- **Pictures:** photos were named things like "IMG_2041.jpg", "image" or "photo", or had no description. They now have real descriptions (home page slideshow). Product pictures that sit next to the product name are marked as decorative, so they aren't read out twice. The logo, shopping bag icon, Instagram and Facebook icons now have names. The map frame has a title. "Read more" links now say what they are about. "Click here" for the privacy policy is now "privacy policy".
- **Newsletter box:** it now has a label, and the "Subscribed!" message is read out.

### Slideshow
- It used to change slides every 4 seconds with no way to stop it. There is now a **Pause slideshow** button. It stops on its own when someone tabs into it, and it does not auto-play for people whose device is set to reduce motion. The arrows are real buttons. Slide changes you make are announced.

### Colors and readability
Many text colors were too pale to read comfortably. We darkened them but kept your dark green and gold look:
- Grey tagline, grey descriptions, prices, "Allergens" links, filter labels and the footer text.
- White text on the gold "Add to order", "Place order" and "Sign up" buttons is now dark green on gold.
- The cart number badge is now dark green with white text.
- The current-page link in the menu is a darker gold and underlined.
- Slideshow captions now sit on a dark band so they can be read over any picture.
- Required-field stars, error borders and the "Thanks" message use stronger colors. Form fields have a darker border so they can be seen.
- Footer and in-card links are underlined so they don't rely on color alone.

### Zooming
The page used to block pinch-zoom on phones. That is now allowed. People with low vision need it.

## What we tested
- An automated scan (axe-core) of all three pages, at desktop and phone width. Before our changes it reported 73 errors and 39 smaller issues. After, it reports 0 of each. (The scan counts repeats across pages and screen sizes.)
- Your normal-use checks (menu filters, search, Add to order and cart count, allergen popup, slideshow, order form and success message, mobile menu, newsletter). All 10 still pass.
- An automated tab-through of each page confirmed that every control can be reached with the Tab key, has a name and shows a focus outline.

## What this does not prove
Automated tools catch only part of real problems. We have **not** done any of the following, and we are not claiming the site is "compliant" or "100% accessible":
- Testing with a real screen reader (NVDA, JAWS, VoiceOver, TalkBack). The fixes follow standard practice, but how it sounds needs a person to check.
- Testing with people with disabilities, such as the customer who reported the problem. We suggest asking her to try the order flow again.
- Checking on real phones, with magnification software, or with voice control.

## What you still need to do
1. **Have someone test by hand**, ideally a screen reader user, placing a real order from start to finish.
2. **Privacy policy link:** it goes nowhere (`#`). Add a real page.
3. **Image descriptions:** we wrote them from the file names and captions. Please check they match what the pictures really show, and tell us if you replace the photos.
4. **Social media and map:** the map is a placeholder box, and the Instagram and Facebook links point to the sites' home pages. If you add a real map or your own profile links, they need checking again.
5. **The order form doesn't actually send your order anywhere** in this version. It only shows a "Thanks" message. If your real ordering system differs, re-test it.
6. **Keep it up:** new pages, photos (always add a description), colors and form fields should be checked as you add them. Don't use pale grey text, and use real buttons and links.
7. **Add an accessibility contact** (email or phone) for customers who hit a problem, and answer promptly.

## Files
- Fixed site: `work/site/` (index.html, menu.html, order.html, css/style.css, js/site.js)
