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
