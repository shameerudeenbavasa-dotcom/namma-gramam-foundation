import { PARTNERS } from '../data/partners';
import type { SiteContent } from './content.en';

/** Main navigation, in the order given by the brief. Labels come from the current language. */
export const NAV_ROUTES: { to: string; key: keyof SiteContent['nav'] }[] = [
  { to: '/about', key: 'about' },
  { to: '/initiatives', key: 'initiatives' },
  { to: '/approach', key: 'approach' },
  { to: '/be-a-part-of-change', key: 'change' },
  { to: '/events', key: 'events' },
  { to: '/stories', key: 'stories' },
  { to: '/contact', key: 'contact' },
];

/** The organisations NGF works with. Linked only when there are some (src/data/partners.ts). */
export const PARTNERS_ROUTE = '/partners';

/** The topics listed under a main menu title. Contact has none: it is a single form. */
export function menuTopics(key: keyof SiteContent['nav'], c: SiteContent): { to: string; label: string }[] {
  const onPage = (path: string, topics: readonly { id: string; label: string }[]) => topics.map((t) => ({ to: `${path}#${t.id}`, label: t.label }));
  switch (key) {
    case 'about':
      return [...onPage('/about', c.menuTopics.about), { to: '/impact-and-transparency', label: c.about.transparency.title }];
    case 'initiatives':
      return onPage('/initiatives', c.menuTopics.initiatives);
    case 'approach':
      return onPage('/approach', c.menuTopics.approach);
    case 'change':
      return [...onPage('/be-a-part-of-change', c.change.ways), ...(PARTNERS.length ? [{ to: PARTNERS_ROUTE, label: c.partners.header.title }] : [])];
    case 'events':
      return onPage('/events', c.events.groups.map((g) => ({ id: g.id, label: g.title })));
    case 'stories':
      return onPage('/stories', c.stories.sections.map((s) => ({ id: s.id, label: s.title })));
    default:
      return [];
  }
}

export const PARTNER_ROUTE = '/be-a-part-of-change#partner';

export const FOOTER_EXTRA_ROUTES: { to: string; key: 'partners' | 'impact' | 'privacy' | 'terms' }[] = [
  ...(PARTNERS.length ? [{ to: PARTNERS_ROUTE, key: 'partners' as const }] : []),
  { to: '/impact-and-transparency', key: 'impact' },
  { to: '/privacy-policy', key: 'privacy' },
  { to: '/terms-and-conditions', key: 'terms' },
];

/** Opens the form for joining one event. */
export const joinLink = (event: string) => `/events?join=${event}#join-event`;

/** Builds a Contact page link that pre-selects an enquiry and pre-fills the opening message. */
export const contactLink = (intent: string) => `/contact?intent=${intent}#contact-form`;
