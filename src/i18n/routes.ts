import type { SiteContent } from './content.en';

/** Main navigation, in the order given by the brief. Labels come from the current language. */
export const NAV_ROUTES: { to: string; key: keyof SiteContent['nav'] }[] = [
  { to: '/about', key: 'about' },
  { to: '/initiatives', key: 'initiatives' },
  { to: '/approach', key: 'approach' },
  { to: '/be-a-part-of-change', key: 'change' },
  { to: '/stories', key: 'stories' },
  { to: '/contact', key: 'contact' },
];

export const PARTNER_ROUTE = '/be-a-part-of-change#partner';

export const FOOTER_EXTRA_ROUTES: { to: string; key: 'impact' | 'privacy' | 'terms' }[] = [
  { to: '/impact-and-transparency', key: 'impact' },
  { to: '/privacy-policy', key: 'privacy' },
  { to: '/terms-and-conditions', key: 'terms' },
];

/** Builds a Contact page link that pre-selects an enquiry and pre-fills the opening message. */
export const contactLink = (intent: string) => `/contact?intent=${intent}#contact-form`;
