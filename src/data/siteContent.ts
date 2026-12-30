import { OFFICIAL_ASSETS } from '../assets/assetPaths';
import { en } from '../i18n/content.en';
import { ORGANISATION_DATA } from './organisation';
import { ta } from '../i18n/content.ta';
import type { Language } from '../i18n/LanguageContext';

/** Stories, events, pictures and page text that NGF's team changes in the control panel (console/), published as /content/site.json. */
type Words = Record<Language, string>;
interface Photo {
  file: string;
  w: number;
  h: number;
  alt: Words;
}
export interface Story {
  id: string;
  section: string;
  date: string;
  title: Words;
  body: Words;
  photo: Photo | null;
}
export interface SiteEvent {
  id: string;
  /** First and last day, such as 2027-01-15. The same for a one-day event. */
  start: string;
  end: string;
  /** Such as 09:30, or empty. */
  time: string;
  title: Words;
  place: Words;
  body: Words;
  photo: Photo | null;
  /** NGF lets visitors join it. */
  join: boolean;
}
export type EventGroup = 'upcoming' | 'ongoing' | 'past';
interface Counter {
  number: number;
  plus: boolean;
  label: Words;
}
interface SiteContentFile {
  stories: Story[];
  /** Missing in a copy kept from before the website had them. */
  events?: SiteEvent[];
  counters?: Counter[];
  images: Partial<Record<'hero' | 'belief' | 'storytelling' | 'education' | 'livelihood' | 'community', Photo>>;
  /** Changed words, by their place in content.en.ts / content.ta.ts, such as "about.vision.text". */
  text?: Record<Language, Record<string, string | string[]>>;
  info?: { email?: string; office?: string[]; social?: Record<string, string> };
  leaders?: { name: Words; role: Words; bio: Words; photo: Photo | null }[] | null;
  /** The optional sections NGF switched on. The others are hidden, also when this is missing. */
  shown?: Section[];
}
/** Sections that NGF's team can show or hide in the control panel, under Page text. */
export type Section = 'leaders' | 'inspire' | 'partners';

declare global {
  interface Window {
    __ngfSite?: Promise<SiteContentFile | null>;
  }
}

let site: SiteContentFile = { stories: [], images: {} };

export const photoUrl = (p: Photo) => `${import.meta.env.BASE_URL}content/uploads/${p.file}`;

/** The control panel shows unsaved words in a frame of the real page. Only this website itself can fill in this storage. */
const preview = ((): (Partial<SiteContentFile> & { lang?: Language }) | null => {
  try {
    return window.parent === window ? null : JSON.parse(window.sessionStorage.getItem('ngf-preview') ?? 'null');
  } catch {
    return null;
  }
})();
export const previewLanguage = preview?.lang;

const isTexts = (v: unknown): v is string[] => Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'string');

const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** Replaces the words at one place. A place that no longer exists, or holds something else, is left alone. */
function setWords(content: object, place: string, value: unknown) {
  const keys = place.split('.');
  const last = keys.pop()!;
  let at: unknown = content;
  for (const k of keys) at = at && typeof at === 'object' && has(at, k) ? (at as Record<string, unknown>)[k] : null;
  if (!at || typeof at !== 'object' || !has(at, last)) return;
  const spot = at as Record<string, unknown>;
  if ((typeof spot[last] === 'string' && typeof value === 'string') || (isTexts(spot[last]) && isTexts(value))) spot[last] = value;
}

const SOCIAL_NAMES: Record<string, string> = { facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube', x: 'X', linkedin: 'LinkedIn', whatsapp: 'WhatsApp' };
const isWebLink = (v: unknown): v is string => typeof v === 'string' && v.startsWith('https://');

function applyWords({ text, info, leaders }: Partial<SiteContentFile>) {
  for (const [lang, content] of [['en', en], ['ta', ta]] as const) {
    const changed = text?.[lang] ?? {};
    for (const [place, value] of Object.entries(changed)) setWords(content, place, value);
    // The moving headline is read aloud as one sentence.
    const { hero } = content.home;
    if (Object.keys(changed).some((k) => k.startsWith('home.hero.'))) hero.aria = [...hero.words, hero.with, hero.phrases.join(', ')].filter(Boolean).join(' ');
    if (leaders?.length) {
      content.about.leadership.people = leaders.map((p) => ({
        name: pick(p.name, lang).text,
        role: pick(p.role, lang).text,
        bio: pick(p.bio, lang).text,
        initials: (p.name.en || p.name.ta).split(/\s+/).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase(),
        photo: p.photo ? photoUrl(p.photo) : undefined,
      }));
    }
  }
  if (info?.email) ORGANISATION_DATA.contact.email = info.email;
  if (isTexts(info?.office)) ORGANISATION_DATA.contact.registeredOffice = info.office;
  ORGANISATION_DATA.socialLinks = Object.entries(info?.social ?? {}).flatMap(([k, url]) => (SOCIAL_NAMES[k] && isWebLink(url) ? [{ label: SOCIAL_NAMES[k], url }] : []));
}

/** The built-in words and pictures, so that newer content never mixes with an older copy shown before it. */
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const BUILT_IN = copy({ en, ta, organisation: ORGANISATION_DATA, assets: OFFICIAL_ASSETS });

function show(data: SiteContentFile) {
  const fresh = copy(BUILT_IN);
  Object.assign(en, fresh.en);
  Object.assign(ta, fresh.ta);
  Object.assign(ORGANISATION_DATA, fresh.organisation);
  const { pillars } = OFFICIAL_ASSETS;
  const places = { hero: OFFICIAL_ASSETS.hero, belief: OFFICIAL_ASSETS.beliefBackground, storytelling: OFFICIAL_ASSETS.storytelling, ...pillars };
  const original = { hero: fresh.assets.hero, belief: fresh.assets.beliefBackground, storytelling: fresh.assets.storytelling, ...fresh.assets.pillars };
  site = { ...data, ...preview };
  applyWords(site);
  for (const [slot, place] of Object.entries(places)) {
    Object.assign(place, original[slot as keyof typeof places]);
    const p = data.images[slot as keyof typeof places];
    if (!p) continue;
    Object.assign(place, { src: photoUrl(p), width: p.w, height: p.h });
    // The built-in description is about the old photo, so it goes too, even if no new one was written.
    for (const [text, alt] of [[en, p.alt.en || p.alt.ta], [ta, p.alt.ta || p.alt.en]] as const) {
      if (slot === 'hero') text.about.whoWeAre.imageAlt = alt;
      const pillar = text.pillars.find((x) => x.id === slot);
      if (pillar) pillar.imageAlt = alt;
    }
  }
}

const usable = (d: SiteContentFile | null): d is SiteContentFile => !!d && Array.isArray(d.stories) && !!d.images;
const KEPT = 'ngf-site-copy';
const readCopy = (): SiteContentFile | null => {
  try {
    return JSON.parse(window.localStorage.getItem(KEPT) ?? 'null');
  } catch {
    return null;
  }
};
const keepCopy = (data: SiteContentFile) => {
  try {
    window.localStorage.setItem(KEPT, JSON.stringify(data));
  } catch {
    // No room or not allowed: the site works without it.
  }
};

let version = 0;
const listeners = new Set<() => void>();
/** For LanguageContext: draws the pages again when newer content arrives after they were first shown. */
export const siteVersion = () => version;
export const onSiteChange = (redraw: () => void) => {
  listeners.add(redraw);
  return () => void listeners.delete(redraw);
};

/**
 * Waits briefly for the file. On a slow connection the page starts with the copy from the last visit (or the built-in
 * content), and changes when the file arrives.
 */
export async function loadSiteContent() {
  const arriving = Promise.resolve(window.__ngfSite ?? null).catch(() => null);
  const late = new Promise<'late'>((done) => window.setTimeout(() => done('late'), 2500));
  const first = await Promise.race([arriving, late]);
  if (first !== 'late' && usable(first)) {
    show(first);
    keepCopy(first);
    return;
  }
  const old = readCopy();
  if (usable(old)) show(old);
  void arriving.then((data) => {
    if (!usable(data)) return;
    keepCopy(data);
    if (JSON.stringify(data) === JSON.stringify(old)) return;
    show(data);
    version += 1;
    listeners.forEach((redraw) => redraw());
  });
}

/** NGF's hero photo of December 2026, uploaded in the control panel. */
const NGF_HERO = 'fa9924bc563b505d4ab7e21f.jpg';
/** The swaying leaves are cut from one photo, so each set fits only that photo. Any other photo is shown without them. */
export const heroLeaves = () => {
  const { hero, heroCanopy, heroBranch, hero2Background, hero2Canopy, hero2Branch } = OFFICIAL_ASSETS;
  const file = site.images.hero?.file;
  if (!file) return { background: hero.src, width: hero.width, height: hero.height, canopy: heroCanopy, canopyTop: 0, branch: heroBranch, branchLeft: 0, branchTop: 535 };
  return file === NGF_HERO ? { background: hero2Background.src, width: hero2Background.width, height: hero2Background.height, canopy: hero2Canopy, canopyTop: -16, branch: hero2Branch, branchLeft: -40, branchTop: 605 } : null;
};

export const storiesIn = (section: string) => site.stories.filter((s) => s.section === section);

/** The date in India, wherever the visitor is. */
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const groupOf = (e: SiteEvent): EventGroup => (e.end < today() ? 'past' : e.start > today() ? 'upcoming' : 'ongoing');
const allEvents = () => site.events ?? [];
/** The next one first; for past events, the latest first. */
export const eventsIn = (group: EventGroup) => {
  const found = allEvents().filter((e) => groupOf(e) === group);
  return found.sort((a, b) => (group === 'past' ? -1 : 1) * (a.start + a.time).localeCompare(b.start + b.time));
};
export const findEvent = (id: string) => allEvents().find((e) => e.id === id);
export const canJoin = (e: SiteEvent) => e.join && groupOf(e) !== 'past';
export const anyToJoin = () => allEvents().some(canJoin);

const locale = (lang: Language) => (lang === 'ta' ? 'ta-IN' : 'en-IN');
export const eventDates = (e: SiteEvent, lang: Language) => {
  const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric' });
  return e.start === e.end ? day(e.start) : `${day(e.start)} – ${day(e.end)}`;
};
export const eventTime = (e: SiteEvent, lang: Language) =>
  e.time ? new Date(`2000-01-01T${e.time}:00`).toLocaleTimeString(locale(lang), { hour: 'numeric', minute: '2-digit' }) : '';

export const isShown = (section: Section) => !!site.shown?.includes(section);

export const impactCounters = () => site.counters ?? [];

/** Uses the other language when a story is not translated yet. */
export const pick = (w: Words, lang: Language) => {
  const own = !!w[lang];
  const used: Language = own ? lang : lang === 'en' ? 'ta' : 'en';
  return { text: w[used], lang: used };
};
