# Handover notes

Points to carry into the NGF handover document. Newest first.

## Full website review: what to expect after the fixes (recorded 2026-12-23)

A review of the whole website, control panel and server setup led to the changes below. They are live since that day.

### What visitors will notice

| Situation | Now |
| --- | --- |
| Slow connection | The page opens with the content from their last visit (or the built-in content on a first visit), then shows NGF's latest changes by itself |
| A page cannot be loaded | A message with "Try again"; the menu stays. Before, the screen went blank |
| Sending a form on a bad connection | It stops after 20 seconds and offers to try again. Sending again does not create a second entry |
| Using their own email app instead | The full message stays on the page with a "Copy the message" button, and the form stays filled in |
| After sending the contact form | The thank-you message is always brought into view |
| Fonts | Come from NGF's own site, not Google. The privacy policy says so by no longer mentioning Google Fonts |
| Keyboard and screen readers | A newly opened page is announced; the step buttons keep their place; closed panels are skipped |
| Many messages from one connection | At most 10 messages in 15 minutes and 30 a day; volunteers 60 and 300, so a school can register together |

### What admins and editors will notice

| Situation | Now |
| --- | --- |
| Sign out fails | The panel says "You are still signed in" and offers to try again. On a shared computer, wait for the sign-in page |
| Too many wrong passwords | After 10 in 15 minutes from one connection, wait 15 minutes. Correct sign-ins do not count |
| Undo | Refused if a colleague changed something after the list was opened. The list is updated; look again, then decide |
| Undo several times | Each press goes back one more step. "Bring it back" reverses the last undo |
| Two people change the same thing | The second person is told, instead of overwriting the first |
| Saving a story on a bad connection | Pressing save again does not publish it twice |
| Session ends while writing | The sign-in box stays until signing in works, and the text is kept |
| Typing in the assistant | It asks before closing, starting again or changing language if something is not saved |
| Emptying a text box | The panel says what will happen. The draft notices on Privacy Policy and Terms can now be removed this way; other texts go back to the original words |
| Volunteer areas and modes | The English and Tamil lists must have the same number of lines, in the same order, or they cannot be saved |
| Messages or volunteers nearly full | A warning from 1,600 of 2,000 entries, on the home screen and in the email alert. "Delete all finished ones" clears them together. Download the volunteer list for Excel first |
| One wrong alert address | The others get each alert once, and the panel shows the problem |

### Live since 2026-12-23

- The website and the control panel are both updated on the server.
- GitHub now uploads with its own limited user, `ngf-deploy`, which can only write to the website folder.
- If the panel must go back to the version before: the old panel and its data are on the server in
  `/root/ngf-before-undo-20261223.tgz`. It holds visitors' messages, so delete it once it is no longer needed.

### For whoever maintains the site

- Moving to NGF's own domain needs five steps, now listed in `deploy/README.md`. The forms stop working if step 3 is missed.
- Deploying keeps old files in `assets/`, so visitors with the site already open are not cut off. They add up slowly and can be
  cleared by hand now and then.
- `deploy/nginx-nammagramam.conf` is for a new server only. Do not copy it over the live one.

### Tamil text approval

NGF approves or edits all Tamil text (website, leaders, stories and the 20 newest panel texts) in the control panel: `/console/#tamil`, or the first tile on its home screen.
Edits to website texts are live at once. For someone who should only do this, add them
under People as "Can only approve the Tamil text": they see no messages, volunteers or other screens.
A text changed after its approval must be approved again. Edits to the panel's own texts (keys 21 to 40) are kept in `/var/lib/ngf/approvals.json`
and must be put into `console/web` by hand (40 is in `console/server.py`). When that is done, `approve.js` can be removed.

### Still open

- Tested in Chrome on a Mac. On the live server, only opening the pages and the sign-in page was tested. Not tested in Safari or
  on a real phone.
- The new Tamil sentences, on the website and in the panel, need NGF's approval.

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

## Events, programs, numbers and partners (recorded 2026-12-27)

### What visitors will notice

- A new **Events** page with Upcoming, Ongoing and Past Events. Events move between the three by themselves, by India's date.
- **Join this event** on every event that is open, and **Join Events** on the home page while at least one is open.
- **Programs We Conducted** at the bottom of Flagship Initiatives.
- Numbers that count up on the home page. Hidden until NGF enters some.
- A **Partners** page. Nothing links to it until the first partner is added in `src/data/partners.ts`.
- On computers, the English menu now has its own row, like the Tamil one: seven titles do not fit beside the logo.

### What admins and editors will notice

- New screens **Events** and **Participants**. Participants can be filtered by event and downloaded for Excel.
- Programs are added like stories: choose "Programs We Conducted" as the place.
- The numbers are under Page text > Numbers on the home page. Use only numbers NGF can prove.
- Deleting an event does not delete the people who joined it. Delete them under Participants when they are no longer needed.

### For whoever maintains the site

- Update the control panel before the website, or the Join form appears before the server can accept it.
- NGF's edited texts are kept by position. Add new entries at the end of a list in `content.en.ts` and `content.ta.ts`, or saved
  edits move to the wrong text.

### Still open

- NGF to approve the new Tamil texts, and the new privacy section "When you join an event".
- Partner names, logos and links, with their permission.
- Tested in Chrome on a Mac only, not in Safari or on a real phone.
