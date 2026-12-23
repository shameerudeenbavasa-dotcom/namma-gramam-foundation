# Handover notes

Points to carry into the NGF handover document. Newest first.

## Menu dropdowns: review findings (recorded 2026-12-23)

Each main menu title now lists its page's topics in a dropdown. A code review of the first version found these
problems. All are in the menu (`src/layouts/Navbar.tsx`) unless another file is named.

| # | Problem found | Who it affected | Fix |
| --- | --- | --- | --- |
| 1 | An open dropdown did not close on a tap elsewhere, and two could be open at once | Large tablets showing the desktop menu | One shared "open" title; pressing outside closes it |
| 2 | Tapping the arrow again did not close the dropdown | Laptops with a mouse and a touch screen | The arrow checks whether a mouse or a finger pressed it |
| 3 | The mobile menu could stay open after following a link within the page | Phones and tablets | Closes on any change of address, and on a tap outside |
| 4 | Keyboard focus was lost after choosing a topic | Keyboard and screen reader users | Focus moves to the chosen topic (`src/layouts/MainLayout.tsx`) |
| 5 | A very long title could run off the screen | Dropdowns using titles edited in the control panel | Limited width; long titles wrap and long lists scroll |
| 6 | The visitor could miss the chosen topic if the page took over about 1.5 seconds to load | Slow connections | Waits for the page, goes to the topic, and corrects the position if the layout moved (`src/layouts/MainLayout.tsx`) |

Also raised: the English menu might touch the language switcher at 1280px. Measured in Chrome, it does not; no change made.

### For whoever maintains the site

- Dropdown topics are listed by `menuTopics()` in `src/i18n/routes.ts`. Each topic's `id` must match an `id` on its page.
- About Us, Our Initiatives and Our Approach use short names from `menuTopics` in `content.en.ts` and `content.ta.ts`.
  These cannot be edited in the control panel.
- Be a Part of Change, Stories and the Impact & Transparency link use the page's own words, which can be edited in the control
  panel. Keep them short.

### Still open

- NGF to approve the short Tamil names in `menuTopics` (`content.ta.ts`); they are drafts.
- Not yet tried in Safari or on a real phone or tablet; tested in Chrome only.
