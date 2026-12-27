# Namma Gramam Foundation — Website

Bilingual (English / தமிழ்) website for Namma Gramam Foundation, built from the
"Website Content & Structure – Final Development Brief".

React 19 · Vite · Tailwind CSS 4 · Framer Motion. Deployed to the Oracle server by `.github/workflows/deploy-oracle.yml`
on every push to `main` (see `deploy/README.md`).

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
| Email, registered office, social links | `src/data/organisation.ts` |
| Partners page: names, logos, links | `src/data/partners.ts`, with the logos in `public/assets/partners/` |
| Images (logo, hero, pillar photos) | `public/assets/` and `src/assets/assetPaths.ts` |

## Still to be supplied by NGF

These spots are clearly marked on the site as "to be published" until the real content arrives:

- **Leadership** — approved photographs and biographies.
- **Leaders Who Inspire Change** — curated list and biographies.
- **Namma Oor Kathai** — event photographs; **Stories** — verified stories.
- **Partners** — names, logos and website links, with each partner's permission. Until `src/data/partners.ts` has one,
  nothing links to `/partners` and search engines skip it.
- **Reports & documents**, verified programme updates, social media accounts.
- **Tamil translation approval** — the Tamil text is a draft and carries a notice saying so; remove
  `draftNoticeBadge`/`draftNoticeText` in `content.ta.ts` once approved.
- **Privacy Policy and Terms & Conditions** — drafts, to be reviewed.

## Control panel

NGF's own team changes stories, programs, events, pictures, page text and the numbers on the home page, and reads messages,
volunteer registrations and event participants, at `/console/` (not linked from the site, sign-in needed).
The code is in `console/`; see `console/README.md`. What they save is kept on the server in `/var/lib/ngf`,
never in this repository, so deploying the site does not overwrite it.

## Contact form, volunteer registration and joining events

The forms send to `/api/contact`, `/api/volunteer` and `/api/event`, which the control panel's service answers. They are saved in
`/var/lib/ngf/messages.json`, `volunteers.json` and `participants.json`, and read under **Messages**, **Volunteers** and
**Participants** in the panel.
A main admin can turn on email alerts there, under **People**. If saving fails, the form offers the visitor's own email app instead.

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
