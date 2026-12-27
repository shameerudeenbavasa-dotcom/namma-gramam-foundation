import { ORGANISATION_DATA } from '../data/organisation';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim());
}

/** Many systems do not open a longer link. One Tamil letter takes nine places in it. */
const LONGEST_LINK = 1900;

/** Builds a mailto: link to the NGF inbox with a pre-filled subject and body. A message that does not fit is replaced by `tooLong`. */
export function buildMailtoHref(subject: string, body: string, tooLong: string) {
  const link = (text: string) => `mailto:${ORGANISATION_DATA.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  return link(body).length > LONGEST_LINK ? link(tooLong) : link(body);
}

/** Accepts Indian and international numbers: optional +, then 10–15 digits (spaces, dashes and brackets allowed). */
export function isValidPhone(value: string) {
  const trimmed = value.trim();
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

/** Only NGF's own server can store what visitors send. A copy served from anywhere else (a sub-path) opens the visitor's email app instead. */
export const HAS_SERVER = import.meta.env.BASE_URL === '/';

/** A number for one filled-in form. The server uses it to save the form once, even if it is sent again after a lost reply. */
export const newOnce = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join('');

/** The event can no longer be joined, although the page still showed the button. */
export const CLOSED = 'closed';

/** Saves a form on NGF's own server, where NGF's team reads it in the control panel. Gives up after 20 seconds, so the visitor can try again. */
export async function sendToServer(form: 'contact' | 'volunteer' | 'event', data: object) {
  const giveUp = new AbortController();
  const timer = window.setTimeout(() => giveUp.abort(), 20000);
  try {
    const res = await fetch(`/api/${form}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: giveUp.signal });
    if (!res.ok) throw new Error(res.status === 409 ? CLOSED : 'Delivery failed');
  } finally {
    window.clearTimeout(timer);
  }
}

export const inputClass =
  'w-full min-h-[46px] px-3.5 py-2.5 rounded-md border bg-[#FFFFFF] text-sm sm:text-base text-[#111418] placeholder:text-[#5E6470]/55 focus:border-[#586BB0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#586BB0]/25 transition-colors';

export const chipClass = (selected: boolean) =>
  [
    'px-3.5 py-2 rounded-full border text-sm font-semibold transition-colors cursor-pointer',
    selected ? 'bg-[#586BB0] border-[#586BB0] text-white shadow-xs' : 'bg-[#FFFFFF] border-[#E6E6E1] text-[#111418] hover:border-[#586BB0] hover:text-[#586BB0]',
  ].join(' ');
