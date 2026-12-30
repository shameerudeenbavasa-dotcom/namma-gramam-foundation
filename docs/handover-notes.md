# Handover notes

Points to carry into the NGF handover document. Newest first.

## The website moved to www.nammagramam.org (recorded 2026-12-30)

- The website and the control panel (`/console/`) are at https://www.nammagramam.org. The address without `www` leads there too.
- At GoDaddy only the `A` record `@` was changed, from GoDaddy's own site builder to `140.245.240.141`. NGF's email records stayed as they were.
- The old preview address `ngf.euvantage.co.in` forwards to the new one until it is closed.
- NGF's previous GoDaddy site left a helper in visitors' browsers that kept showing the old page. `public/sw.js` removes it. Keep that
  file for at least a year.
- The certificate renews by itself. **The domain does not:** it expires on 9 February 2027, and GoDaddy showed auto-renew as off.

## Moving leaves on the hero photo (recorded 2026-12-30)

The leaves sway on NGF's own hero photo, as they did on the original one. They are cut out of that photo (`ngf-hero2-*.webp`), so
they fit only that file, named in `src/data/siteContent.ts`. If NGF uploads another main picture, it is shown without swaying
leaves until new cut-outs are made. Visitors who turned animations off see the photo without movement.

## Sections that can be hidden (recorded 2026-12-30)

NGF asked to hide three sections for now, with a switch in the control panel to bring each one back:

| Switch | What it shows or hides |
| --- | --- |
| Leadership | "The People Behind Namma Gramam Foundation" on About Us, and its line in the menu |
| Leaders Who Inspire Change | That section on About Us, and its line in the menu |
| Partners | The Partnerships section of the home page, and the Our Partners page |

- In the panel: **Page text > Show or hide sections**. Main admins and editors can use it, and "Undo a change" works for it.
- Hiding deletes nothing. The panel marks a hidden section, and "See how it looks" still shows it.
- All three are hidden until someone switches them on.
- Not affected: the directors' names under Board of Directors on Impact & Transparency, the "Partner with Us" button, and the
  partner section on Be a Part of Change.
- The website hides the sections by itself. The switches appear after the control panel is updated on the server.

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

### Tamil text approval: finished

NGF approved all 411 Tamil texts by 2026-12-24 and corrected 191 of them. The corrections are now in `src/i18n/content.ta.ts`.
The draft notice on the Tamil pages and the approval screen in the panel are gone, and NGF needs no further approval step.
NGF can still change the texts of the pages under **Page text**. The menu, footer, browser tab titles and some small form and button
texts are not there: the Tamil ones could only be changed on the approval screen, so they now need the website team.
The 191 corrections are also still saved on the server, and what is saved there wins over the code. To change one of those
texts in the code, its saved copy in `/var/lib/ngf/content.json` must be changed or removed too. Accounts that could only approve can no longer sign in; a main admin can remove
them under **People**. The record of who approved what stays in `/var/lib/ngf/approvals.json`; nothing uses it any more.

### Still open

- Tested in Chrome on a Mac. On the live server, only opening the pages and the sign-in page was tested. Not tested in Safari or
  on a real phone.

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

- Not yet tried in Safari or on a real phone or tablet; tested in Chrome only.

## Events, programs, numbers and partners (recorded 2026-12-27)

### What visitors will notice

- A new **Events** page with Upcoming, Ongoing and Past Events. Events move between the three by themselves, by India's date.
- **Join this event** on every event that is open, and **Join Events** on the home page while at least one is open.
  All Join buttons are in the blue of the logo (`#586BB0`). So are the partnership, volunteer and contact buttons on the home page (since 2026-12-30).
- **Programs We Conducted** at the bottom of Flagship Initiatives.
- Numbers that count up on the home page. Hidden until NGF enters some.
- A **Partners** page. Nothing links to it until the first partner is added in `src/data/partners.ts`.
- The Tamil pages show NGF's 191 corrected texts, now part of the website itself, and no longer the draft notice at the top.
- On computers, the English menu now has its own row, like the Tamil one: seven titles do not fit beside the logo.

### What admins and editors will notice

- New screens **Events** and **Participants**. Participants can be filtered by event and downloaded for Excel.
- The Tamil approval screen is gone. See "Tamil text approval: finished" above.
- Programs are added like stories: choose "Programs We Conducted" as the place.
- The numbers are under Page text > Numbers on the home page. Use only numbers NGF can prove.
- Deleting an event does not delete the people who joined it. Delete them under Participants when they are no longer needed.

### For whoever maintains the site

- Update the control panel before the website, or the Join form appears before the server can accept it.
- NGF's edited texts are kept by position. Add new entries at the end of a list in `content.en.ts` and `content.ta.ts`, or saved
  edits move to the wrong text.

### How it goes live

1. Update the panel on the server with the command in `console/README.md`. A first version, with Events and Participants, was
   installed on 2026-12-27. It must be run again for the removal of the approval screen.
2. Merge pull request 23. This puts the website live at once.
3. NGF's team adds the events, programs and numbers. The partners are added in the code.

### Still open

- The Tamil texts of the Events, Programs and Partners parts were written after NGF's approval, in NGF's wording. NGF has not
  checked them. No approval step is needed; NGF can change most of them under Page text.
- The Tamil menu name of "Our Approach" is "நமது முன்னெடுப்புகள்", as NGF approved it. It means "Our Initiatives" and stands beside
  the menu name that says the same. NGF to decide; the website team can change it to "எங்கள் அணுகுமுறை".
- The Tamil Terms page uses "அறக்கட்டளை" for NGF's name in two places, while the other texts say "ஃபவுண்டேஷன்". Both were approved.
- NGF to review the new privacy section "When you join an event", like the rest of the draft privacy policy.
- Partner names, logos and links, with their permission.
- Tested in Chrome on a Mac only, not in Safari or on a real phone.
