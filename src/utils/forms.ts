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
