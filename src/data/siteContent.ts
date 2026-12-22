import { OFFICIAL_ASSETS } from '../assets/assetPaths';
import { en } from '../i18n/content.en';
import { ORGANISATION_DATA } from './organisation';
import { ta } from '../i18n/content.ta';
import type { Language } from '../i18n/LanguageContext';

/** Stories, pictures and page text that NGF's team changes in the control panel (console/), published as /content/site.json. */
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
interface SiteContentFile {
  stories: Story[];
  images: Partial<Record<'hero' | 'belief' | 'storytelling' | 'education' | 'livelihood' | 'community', Photo>>;
  /** Changed words, by their place in content.en.ts / content.ta.ts, such as "about.vision.text". */
  text?: Record<Language, Record<string, string | string[]>>;
  info?: { email?: string; office?: string[]; volunteer?: string; social?: Record<string, string> };
  leaders?: { name: Words; role: Words; bio: Words; photo: Photo | null }[] | null;
}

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
  if (typeof info?.volunteer === 'string') ORGANISATION_DATA.volunteerFormUrl = isWebLink(info.volunteer) ? info.volunteer : '';
  ORGANISATION_DATA.socialLinks = Object.entries(info?.social ?? {}).flatMap(([k, url]) => (SOCIAL_NAMES[k] && isWebLink(url) ? [{ label: SOCIAL_NAMES[k], url }] : []));
}

/** Waits briefly for the file. Without it (for example on GitHub Pages) the built-in pictures are used. */
export async function loadSiteContent() {
  const late = new Promise<null>((done) => window.setTimeout(() => done(null), 2500));
  const data = await Promise.race([window.__ngfSite ?? null, late]).catch(() => null);
  if (!data || !Array.isArray(data.stories) || !data.images) return;
  site = { ...data, ...preview };
  applyWords(site);
  const { pillars } = OFFICIAL_ASSETS;
  const places = { hero: OFFICIAL_ASSETS.hero, belief: OFFICIAL_ASSETS.beliefBackground, storytelling: OFFICIAL_ASSETS.storytelling, ...pillars };
  for (const [slot, place] of Object.entries(places)) {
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

/** The swaying branches are cut from the original hero photo, so they only fit that one. */
export const hasCustomHero = () => !!site.images.hero;

export const storiesIn = (section: string) => site.stories.filter((s) => s.section === section);

/** Uses the other language when a story is not translated yet. */
export const pick = (w: Words, lang: Language) => {
  const own = !!w[lang];
  const used: Language = own ? lang : lang === 'en' ? 'ta' : 'en';
  return { text: w[used], lang: used };
};
