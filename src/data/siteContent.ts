import { OFFICIAL_ASSETS } from '../assets/assetPaths';
import { en } from '../i18n/content.en';
import { ta } from '../i18n/content.ta';
import type { Language } from '../i18n/LanguageContext';

/** Stories and pictures that NGF's team changes in the control panel (console/), published as /content/site.json. */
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
}

declare global {
  interface Window {
    __ngfSite?: Promise<SiteContentFile | null>;
  }
}

let site: SiteContentFile = { stories: [], images: {} };

export const photoUrl = (p: Photo) => `${import.meta.env.BASE_URL}content/uploads/${p.file}`;

/** Waits briefly for the file. Without it (for example on GitHub Pages) the built-in pictures are used. */
export async function loadSiteContent() {
  const late = new Promise<null>((done) => window.setTimeout(() => done(null), 2500));
  const data = await Promise.race([window.__ngfSite ?? null, late]).catch(() => null);
  if (!data || !Array.isArray(data.stories) || !data.images) return;
  site = data;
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
