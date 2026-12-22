# Namma Gramam Foundation — Website

Bilingual (English / தமிழ்) website for Namma Gramam Foundation, built from the
"Website Content & Structure – Final Development Brief".

React 19 · Vite · Tailwind CSS 4 · Framer Motion. Deployed to GitHub Pages by `.github/workflows/deploy.yml`
on every push to `main` (Settings → Pages → Source must be **GitHub Actions**).

## Run locally

```bash
npm ci
npm run dev
```

## Where to change things

| What | File |
| --- | --- |
| All English text | `src/i18n/content.en.ts` |
| All Tamil text (same structure; TypeScript flags anything missing) | `src/i18n/content.ta.ts` |
| Email, registered office, volunteer Google Form link, contact-form inbox, social links | `src/data/organisation.ts` |
| Images (logo, hero, pillar photos) | `public/assets/` and `src/assets/assetPaths.ts` |

## Still to be supplied by NGF

These spots are clearly marked on the site as "to be published" until the real content arrives:

- **Volunteer Registration Google Form** — paste the link into `volunteerFormUrl`.
- **Thirukkural** — the confirmed verse, English meaning and explanation (About Us).
- **Leadership** — approved photographs and biographies.
- **Leaders Who Inspire Change** — curated list and biographies.
- **Namma Oor Kathai** — event photographs; **Stories** — verified stories.
- **Reports & documents**, verified programme updates, social media accounts.
- **Tamil translation approval** — the Tamil text is a draft and carries a notice saying so; remove
  `draftNoticeBadge`/`draftNoticeText` in `content.ta.ts` once approved.
- **Privacy Policy and Terms & Conditions** — drafts, to be reviewed.

## Control panel

NGF's own team changes stories and pictures at `/console/` (not linked from the site, sign-in needed).
The code is in `console/`; see `console/README.md`. What they save is kept on the server in `/var/lib/ngf`,
never in this repository, so deploying the site does not overwrite it.

## Contact form

Messages are delivered by [FormSubmit](https://formsubmit.co) to the address in `contactFormRecipient`.
The first message sent from the live site triggers a one-time "Activate Form" email to that inbox:
click it once and every later message arrives directly. If delivery ever fails, the form offers the
visitor's own email app instead.

## Page addresses and search engines

`site-files.ts` runs at the end of every build. It writes one HTML file per page with its own title and description,
`404.html`, `robots.txt`, `sitemap.xml`, and `page-text.json` (the original words, which the control panel offers for
editing). When the site moves to another address, change `SITE` in that file. When a page is added, add it there too,
otherwise the server answers "page not found". On the server, nginx needs:

```
location / {
    rewrite ^/(.+)/$ /$1 permanent;
    try_files $uri $uri.html $uri/ =404;
    add_header Cache-Control "no-cache";
}
error_page 404 /404.html;
```
