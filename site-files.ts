import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { ORGANISATION_DATA } from './src/data/organisation';
import { PARTNERS } from './src/data/partners';
import { en } from './src/i18n/content.en';
import { ta } from './src/i18n/content.ta';

/** The public address of the website, used by search engines. Change it here when the site moves. */
const SITE = 'https://www.nammagramam.org';

const PAGES: [address: string, title: string, description: string][] = [
  ['/', en.pageTitles.home, en.home.hero.desc],
  ['/about', en.pageTitles.about, en.about.header.lead],
  ['/initiatives', en.pageTitles.initiatives, en.initiatives.header.lead],
  ['/approach', en.pageTitles.approach, en.about.belief.paragraphs.join(' ')],
  ['/be-a-part-of-change', en.pageTitles.change, en.change.header.lead],
  ['/volunteer', en.pageTitles.volunteer, en.volunteer.header.lead],
  ['/events', en.pageTitles.events, en.events.header.lead],
  ['/partners', en.pageTitles.partners, en.partners.header.lead],
  ['/stories', en.pageTitles.stories, en.stories.intro.join(' ')],
  ['/contact', en.pageTitles.contact, en.contact.intro.join(' ')],
  ['/impact-and-transparency', en.pageTitles.impact, en.impact.header.lead],
  ['/privacy-policy', en.pageTitles.privacy, en.privacy.header.lead],
  ['/terms-and-conditions', en.pageTitles.terms, en.terms.header.lead],
];
/** Pages with nothing on them yet: they work, but search engines are told to skip them. */
const EMPTY = new Set(PARTNERS.length ? [] : ['/partners']);
/** Addresses of the previous site, which App.tsx sends on to the new pages. */
const OLD = { '/our-work': '/initiatives', '/our-focus': '/initiatives', '/get-involved': '/be-a-part-of-change' };

const safe = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Writes one HTML file per page, each with its own title and description, plus robots.txt, sitemap.xml and
 * page-text.json (the original words, which the control panel offers for editing). Because every page is a file,
 * the server can answer a wrong address with 404.html instead of the home page.
 */
export function siteFiles(): Plugin {
  let out = 'dist';
  return {
    name: 'site-files',
    apply: 'build',
    configResolved: (c) => void (out = path.resolve(c.root, c.build.outDir)),
    closeBundle() {
      const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
      const save = (name: string, text: string) => fs.writeFileSync(path.join(out, name), text);
      const head = (title: string, extra: string) =>
        html
          .replace(/<title>[^<]*<\/title>/, () => `<title>${safe(title)}</title>`)
          .replace(/<meta\s+name="description"[^>]*>/, () => extra);
      const page = ([address, title, description]: (typeof PAGES)[number]) =>
        head(
          title,
          [
            `<meta name="description" content="${safe(description)}" />`,
            ...(EMPTY.has(address) ? ['<meta name="robots" content="noindex" />'] : []),
            `<link rel="canonical" href="${SITE}${address}" />`,
            `<meta property="og:type" content="website" />`,
            `<meta property="og:site_name" content="${safe(en.brand.name)}" />`,
            `<meta property="og:title" content="${safe(title)}" />`,
            `<meta property="og:description" content="${safe(description)}" />`,
            `<meta property="og:url" content="${SITE}${address}" />`,
            `<meta property="og:image" content="${SITE}/assets/ngf-logo.png" />`,
          ].join('\n    '),
        );
      for (const p of PAGES) save(p[0] === '/' ? 'index.html' : `${p[0].slice(1)}.html`, page(p));
      for (const [from, to] of Object.entries(OLD)) save(`${from.slice(1)}.html`, page(PAGES.find((p) => p[0] === to)!));
      save('404.html', head(`${en.common.notFound.title} — ${en.brand.name}`, '<meta name="robots" content="noindex" />'));
      save('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
      save(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.filter(([a]) => !EMPTY.has(a)).map(([a]) => `  <url><loc>${SITE}${a}</loc></url>`).join('\n')}\n</urlset>\n`,
      );
      const { contact } = ORGANISATION_DATA;
      save('page-text.json', JSON.stringify({ en, ta, info: { email: contact.email, office: contact.registeredOffice } }));
    },
  };
}
