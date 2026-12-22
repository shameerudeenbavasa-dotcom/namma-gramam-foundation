import { ORGANISATION_DATA } from '../data/organisation';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim());
}

/** Builds a mailto: link to the NGF inbox with a pre-filled subject and body. */
export function buildMailtoHref(subject: string, bodyLines: string[]) {
  return `mailto:${ORGANISATION_DATA.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join('\n')
  )}`;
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

/** Saves a form on NGF's own server, where NGF's team reads it in the control panel. */
export async function sendToServer(form: 'contact' | 'volunteer', data: object) {
  const res = await fetch(`/api/${form}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  if (!res.ok) throw new Error('Delivery failed');
}

export const inputClass =
  'w-full min-h-[46px] px-3.5 py-2.5 rounded-md border bg-[#FFFFFF] text-sm sm:text-base text-[#111418] placeholder:text-[#5E6470]/55 focus:border-[#586BB0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#586BB0]/25 transition-colors';

export const chipClass = (selected: boolean) =>
  [
    'px-3.5 py-2 rounded-full border text-sm font-semibold transition-colors cursor-pointer',
    selected ? 'bg-[#586BB0] border-[#586BB0] text-white shadow-xs' : 'bg-[#FFFFFF] border-[#E6E6E1] text-[#111418] hover:border-[#586BB0] hover:text-[#586BB0]',
  ].join(' ');
