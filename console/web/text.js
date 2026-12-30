// Page text, contact details, leaders and the numbers on the home page.
import { api, busy, choosePhoto, dialog, errP, go, h, input, lang, mark, photoUrl, refresh, S, sendPhoto, sure, t, toast } from './app.js';

/** The website's original words, made when the website is built. */
let D = null;
export async function loadWords() { try { const r = await fetch('/page-text.json'); D = r.ok ? await r.json() : null; } catch { D = null; } }
export const hasWords = () => !!D;

/* ---------- what can be changed: page, its address, then its parts as [places, name or null to use its heading, note] ---------- */
const HOME_TOO = ['Also shown on the home page', 'முகப்புப் பக்கத்திலும் காட்டப்படும்'];
const part = (place, en, ta, note) => ({ places: [].concat(place), name: en ? [en, ta] : null, note });
const top = (p) => part([`${p}.header`, `${p}.intro`], 'Top of the page', 'பக்கத்தின் மேல் பகுதி');
const each = (p, n, note) => Array.from({ length: n }, (_, i) => part(`${p}.${i}`, null, null, note));
export const PAGES = [
  { id: 'home', name: ['Home page', 'முகப்புப் பக்கம்'], url: '/', parts: [part('home.hero', 'Top of the page', 'பக்கத்தின் மேல் பகுதி'), part('home.about', 'About us part', 'எங்களைப் பற்றிய பகுதி'), part('home.impact', 'Numbers part', 'எண்கள் பகுதி', ['Shown only when there are numbers. Change the numbers under Page text, Numbers on the home page.', 'எண்கள் இருந்தால் மட்டுமே காட்டப்படும். எண்களை “பக்க உரை” பகுதியில் “முகப்புப் பக்க எண்கள்” என்பதில் மாற்றலாம்.']), part('home.belief', 'Our belief part', 'நம்பிக்கைப் பகுதி'), part('home.pillars', 'Focus areas part', 'கவனப் பகுதிகள்'), part('home.approach', 'Our approach part', 'அணுகுமுறைப் பகுதி'), part('home.work', 'Our initiatives part', 'முன்னெடுப்புகள் பகுதி'), part('home.partners', 'Partnerships part', 'கூட்டாண்மைப் பகுதி'), part('home.ways', 'Ways to contribute', 'பங்களிக்கும் வழிகள்'), part('home.cta', 'Contact us part', 'தொடர்புப் பகுதி')] },
  { id: 'about', name: ['About Us', 'எங்களைப் பற்றி'], url: '/about', parts: [top('about'), part('about.whoWeAre', null, null, HOME_TOO), part('about.vision'), part('about.mission'), part('about.belief', null, null, HOME_TOO), part('about.philosophy'), part('about.leadership'), part('about.inspire'), part('about.transparency')] },
  { id: 'initiatives', name: ['Our Initiatives', 'எங்கள் முன்னெடுப்புகள்'], url: '/initiatives', parts: [top('initiatives'), ...each('pillars', 3, HOME_TOO), part(['initiatives.flagship.eyebrow', 'initiatives.flagship.title'], 'Flagship initiatives heading', 'முதன்மை முன்னெடுப்புகள் தலைப்பு'), part('initiatives.flagship.nok'), part('initiatives.flagship.nol'), part('initiatives.flagship.programs')] },
  { id: 'approach', name: ['Our Approach', 'எங்கள் அணுகுமுறை'], url: '/approach', parts: [part(['approach.header', 'approach.paragraphs'], 'Top of the page', 'பக்கத்தின் மேல் பகுதி'), part(['approach.stepsTitle', 'approach.stepsHint', 'approach.overviewTitle'], 'Headings for the steps', 'படிகளின் தலைப்புகள்'), ...each('approach.steps', 6, HOME_TOO), part('approach.cta')] },
  { id: 'change', name: ['Be a Part of Change', 'மாற்றத்தின் பங்காளராகுங்கள்'], url: '/be-a-part-of-change', parts: [part(['change.header', 'change.intro', 'change.waysLabel', 'change.ways'], 'Top of the page', 'பக்கத்தின் மேல் பகுதி'), part('change.volunteer'), part('change.expertise'), part('change.partner'), part('change.support'), part('change.collaborate')] },
  { id: 'volunteer', name: ['Volunteer Registration', 'தன்னார்வலர் பதிவு'], url: '/volunteer', parts: [part('volunteer.header', 'Top of the page', 'பக்கத்தின் மேல் பகுதி')] },
  { id: 'stories', name: ['Stories page', 'கதைகள் பக்கம்'], url: '/stories', parts: [top('stories'), ...each('stories.sections', 4), part('stories.share'), part('stories.emptyNote', 'Shown when there are no stories yet', 'கதைகள் இல்லாதபோது காட்டப்படுவது')] },
  { id: 'events', name: ['Events page', 'நிகழ்வுகள் பக்கம்'], url: '/events', parts: [top('events'), ...each('events.groups', 3)] },
  { id: 'partners', name: ['Partners page', 'கூட்டாளர்கள் பக்கம்'], url: '/partners', parts: [top('partners'), part('partners.cta')] },
  { id: 'contact', name: ['Contact', 'தொடர்பு'], url: '/contact', parts: [top('contact')] },
  { id: 'impact', name: ['Impact & Transparency', 'தாக்கம் & வெளிப்படைத்தன்மை'], url: '/impact-and-transparency', parts: [top('impact'), part('impact.details'), part('impact.governance'), part('impact.reports'), part('impact.updates')] },
  { id: 'privacy', name: ['Privacy Policy', 'தனியுரிமைக் கொள்கை'], url: '/privacy-policy', parts: [part(['privacy.header', 'privacy.draftNote', 'privacy.contactLine'], 'Top and end of the page', 'பக்கத்தின் மேல் மற்றும் இறுதிப் பகுதி'), ...each('privacy.sections', 5)] },
  { id: 'terms', name: ['Terms & Conditions', 'விதிமுறைகள் & நிபந்தனைகள்'], url: '/terms-and-conditions', parts: [part(['terms.header', 'terms.draftNote', 'terms.contactLine'], 'Top and end of the page', 'பக்கத்தின் மேல் மற்றும் இறுதிப் பகுதி'), ...each('terms.sections', 5)] },
];
/** Not shown to visitors, or not words. */
const SKIP = new Set(['id', 'number', 'code', 'aria', 'imageAlt', 'people', 'pendingNote', 'photosNote']);
const NAMES = {
  eyebrow: ['Small heading', 'சிறு தலைப்பு'], title: ['Heading', 'தலைப்பு'], heading: ['Heading', 'தலைப்பு'], name: ['Name', 'பெயர்'], lead: ['Introduction', 'அறிமுகம்'], intro: ['Introduction', 'அறிமுகம்'], sub: ['Text under the heading', 'தலைப்பின் கீழ் உரை'], text: ['Text', 'உரை'], paragraphs: ['Text', 'உரை'], desc: ['Text', 'உரை'], description: ['Text', 'உரை'], summary: ['Short text', 'சிறு உரை'], detail: ['Longer text', 'விரிவான உரை'], closing: ['Last line', 'இறுதி வரி'],
  button: ['Words on the button', 'பொத்தானில் உள்ள சொற்கள்'], link: ['Words on the link', 'இணைப்பில் உள்ள சொற்கள்'], cta: ['Words on the button', 'பொத்தானில் உள்ள சொற்கள்'], storiesCta: ['Words on the button', 'பொத்தானில் உள்ள சொற்கள்'], label: ['Label', 'பெயர்'], note: ['Note', 'குறிப்பு'], draftNote: ['Draft notice', 'வரைவு அறிவிப்பு'], status: ['Status', 'நிலை'], contactLine: ['Line before the email address', 'மின்னஞ்சலுக்கு முந்தைய வரி'],
  emptyNote: ['Shown when the list is empty', 'பட்டியல் காலியாக இருக்கும்போது காட்டப்படுவது'], welcome: ['Welcome line', 'வரவேற்பு வரி'], words: ['Main heading', 'முதன்மைத் தலைப்பு'], with: ['Word before the changing words', 'மாறும் சொற்களுக்கு முந்தைய சொல்'], phrases: ['Changing words at the end', 'இறுதியில் மாறும் சொற்கள்'], titleStart: ['Heading', 'தலைப்பு'], titleEm: ['End of the heading, in colour', 'தலைப்பின் இறுதி, வண்ணத்தில்'], headingStart: ['Heading', 'தலைப்பு'], headingEm: ['End of the heading, in colour', 'தலைப்பின் இறுதி, வண்ணத்தில்'],
  verse: ['Thirukkural verse', 'திருக்குறள்'], meaning: ['Meaning of the verse', 'குறளின் பொருள்'], connection: ['How it connects to NGF', 'NGF உடனான தொடர்பு'],
  focusAreas: ['List of focus areas', 'கவனப் பகுதிகளின் பட்டியல்'], values: ['List of values', 'மதிப்புகளின் பட்டியல்'], categories: ['List', 'பட்டியல்'], themes: ['List of themes', 'கருப்பொருள்களின் பட்டியல்'], topics: ['List of topics', 'தலைப்புகளின் பட்டியல்'], items: ['List', 'பட்டியல்'], partners: ['List of partners', 'கூட்டாளர்களின் பட்டியல்'], modes: ['List', 'பட்டியல்'], areas: ['List', 'பட்டியல்'], interestAreas: ['List of areas', 'பகுதிகளின் பட்டியல்'],
};
const get = (o, place) => place.split('.').reduce((x, k) => (x != null && Object.hasOwn(Object(x), k) ? x[k] : undefined), o);
export const first = (l, place) => get(D[l], place);
export const now = (l, place) => S.text[l][place] ?? first(l, place);
export const kindOf = (place, v) => {
  if (!Array.isArray(v)) return v.length > 90 ? 'long' : 'line';
  const k = place.split('.').pop(); return k === 'words' ? 'words' : k === 'paragraphs' || k === 'intro' ? 'paras' : 'list';
};
export const toText = (v, kind) => (Array.isArray(v) ? v.join(kind === 'words' ? ' ' : kind === 'paras' ? '\n\n' : '\n') : v ?? '');
/** What was typed, in the website's form. Empty means: back to the original words. */
export function fromText(text, kind) {
  const s = text.replace(/\r/g, '').trim(); if (!s) return null;
  if (kind === 'line' || kind === 'long') return s.replace(/\s*\n\s*/g, ' ');
  return s.split(kind === 'words' ? /\s+/ : kind === 'paras' ? /\n\s*\n/ : /\n/).map((x) => x.trim().replace(/\s*\n\s*/g, ' ')).filter(Boolean);
}
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Every place in a part that holds words. */
export function fieldsOf(p) {
  const out = [];
  const walk = (place, label) => {
    const v = first('en', place), key = place.split('.').pop(); if (v == null || SKIP.has(key)) return;
    const own = NAMES[key] ? t(...NAMES[key]) : '';
    if (typeof v === 'string') { if (v || first('ta', place)) out.push({ place, kind: kindOf(place, v), label: [label, own].filter(Boolean).join(': ') || t('Text', 'உரை') }); return; }
    if (Array.isArray(v)) {
      if (typeof v[0] === 'string') return void out.push({ place, kind: kindOf(place, v), label: own || label || t('Text', 'உரை') });
      return v.forEach((x, i) => (Array.isArray(x) ? out.push({ place: `${place}.${i}.1`, kind: 'line', label: first(lang(), `${place}.${i}.0`) }) : walk(`${place}.${i}`, String(i + 1))));
    }
    for (const k of Object.keys(v)) walk(`${place}.${k}`, label);
  };
  for (const place of p.places) walk(place, '');
  return out;
}
const HEAD = ['name', 'title', 'heading'];
export function partName(p) {
  if (p.name) return t(...p.name);
  for (const k of HEAD) { const v = now(lang(), `${p.places[0]}.${k}`); if (v) return v; }
  return '';
}
const both = (pg, p, f = (x) => t(...x)) => `${f(pg.name)}: ${partName(p)}`;
const historyTitle = (pg, p) => ({ en: `${pg.name[0]}: ${p.name ? p.name[0] : partName(p)}`, ta: `${pg.name[1]}: ${p.name ? p.name[1] : partName(p)}` });
/** Finds the places that hold the typed words, in either language. */
export function find(q) {
  const s = q.trim().toLowerCase().replace(/\s+/g, ' '); if (s.length < 2) return [];
  return PAGES.flatMap((pg) => pg.parts.flatMap((p) => fieldsOf(p).flatMap((f) => { const l = [lang(), 'en', 'ta'].find((x) => toText(now(x, f.place), 'words').toLowerCase().includes(s)); return l ? [{ pg, p, f, l, text: toText(now(l, f.place), 'words') }] : []; })));
}
/** The changed words on the website now. Take this when showing them, so a colleague's later change is noticed when saving. */
export const wasNow = (l, f) => S.text[l][f.place] ?? null;
/** Notices the page can do without. Anything else goes back to the original words when it is emptied. */
const MAY_BE_EMPTY = /\.draftNote$/;
export const change = (l, f, text, was) => { const v = fromText(text, f.kind) ?? (MAY_BE_EMPTY.test(f.place) ? '' : null); return { lang: l, path: f.place, was, value: same(v, first(l, f.place)) ? null : v }; };
/** Volunteers choose a line of these lists, and NGF receives the English line at the same place. */
const PAIRED = /^change\.volunteer\.(interestAreas|modes)$/;
export function uneven(changes) {
  const lines = (l, path) => { const c = changes.find((x) => x.lang === l && x.path === path); return new Set((c ? c.value ?? first(l, path) : now(l, path)) || []).size; };
  return changes.some((c) => PAIRED.test(c.path) && lines('en', c.path) !== lines('ta', c.path))
    ? t('The English and Tamil lists must have the same number of lines, in the same order. Otherwise a volunteer’s choice is saved wrongly.', 'ஆங்கிலப் பட்டியலிலும் தமிழ்ப் பட்டியலிலும் ஒரே எண்ணிக்கையில், ஒரே வரிசையில் வரிகள் இருக்க வேண்டும். இல்லையெனில் தன்னார்வலரின் தேர்வு தவறாகச் சேமிக்கப்படும்.') : '';
}
export const saveWords = (pg, p, changes) => ['text', { changes, title: historyTitle(pg, p) }];

/* ---------- seeing it on the real page before saving ---------- */
export async function preview(url, more, look) {
  let l = lang();
  for (;;) {
    sessionStorage.setItem('ngf-preview', JSON.stringify({ text: S.text, info: S.info, leaders: S.leaders, shown: S.shown, ...more, lang: l }));
    const f = h('iframe', { className: 'page', src: url, title: t('The page with your changes', 'உங்கள் மாற்றங்களுடன் பக்கம்') });
    f.onload = async () => {
      const want = look?.(l)?.replace(/\s+/g, ' ').trim().slice(0, 60); if (!want) return;
      for (let i = 0; i < 40 && f.isConnected; i++) {
        const all = [...(f.contentDocument?.querySelectorAll('main *, footer *') || [])].filter((e) => e.textContent.replace(/\s+/g, ' ').includes(want) && e.getClientRects().length);
        const e = all.at(-1); if (e) { await new Promise((r) => setTimeout(r, 500)); e.style.outline = '4px solid #ce272c'; e.style.outlineOffset = '6px'; e.scrollIntoView({ block: 'center' }); return; }
        await new Promise((r) => setTimeout(r, 150));
      }
    };
    const r = await dialog(t('How it will look', 'எப்படித் தெரியும்'), [h('p', { className: 'note' }, t('Not saved yet. Only you can see this.', 'இன்னும் சேமிக்கப்படவில்லை. உங்களுக்கு மட்டுமே தெரியும்.')), f], [[l === 'en' ? 'தமிழ்' : 'English', 'swap'], [t('Close', 'மூடு'), null, 'main']], 'wide');
    sessionStorage.removeItem('ngf-preview'); f.remove(); if (r !== 'swap') return; l = l === 'en' ? 'ta' : 'en';
  }
}
/** The words on the website plus the given changes, for the preview. */
export function withChanges(changes) {
  const text = structuredClone(S.text); for (const c of changes) { if (c.value == null) delete text[c.lang][c.path]; else text[c.lang][c.path] = c.value; } return text;
}
export const lookFor = (changes) => (l) => { const c = changes.find((x) => x.lang === l) || changes[0]; if (!c) return ''; const v = c.value ?? first(c.lang, c.path); return Array.isArray(v) ? v[0] : v; };

/* ---------- screens ---------- */
const back = (to, label) => h('button', { type: 'button', className: 'link', onclick: () => go(to) }, '‹ ' + label);
const tile = (a, b, f) => h('button', { type: 'button', className: 'tile', onclick: f }, h('b', {}, a), h('span', {}, b));
const cut = (s, n = 130) => (s.length > n ? s.slice(0, n).trimEnd() + '…' : s);
const missingWords = () => [h('h1', {}, t('Page text', 'பக்க உரை')), h('p', { className: 'card' }, t('The page text could not be loaded. Check the internet and open the panel again.', 'பக்க உரையை ஏற்ற முடியவில்லை. இணையத்தைச் சரிபார்த்து, பலகத்தை மீண்டும் திறங்கள்.'))];

function textHome() {
  if (!D) return missingWords();
  const list = h('ul', { className: 'list', style: 'margin-top:16px', hidden: true }), none = h('p', { className: 'note', role: 'status' }), tiles = h('div', {}, h('h2', {}, t('Or choose a page', 'அல்லது ஒரு பக்கத்தைத் தேர்ந்தெடுங்கள்')), h('div', { className: 'tiles small' }, PAGES.map((pg) => h('button', { type: 'button', className: 'tile', onclick: () => go({ view: 'page', id: pg.id }) }, h('b', {}, t(...pg.name))))),
    h('h2', {}, t('Contact details and people', 'தொடர்பு விவரங்களும் நபர்களும்')), h('div', { className: 'tiles', style: 'margin-top:0' }, tile(t('Contact details and links', 'தொடர்பு விவரங்கள், இணைப்புகள்'), t('Email, office address, social media', 'மின்னஞ்சல், அலுவலக முகவரி, சமூக ஊடகம்'), () => go({ view: 'info' })), tile(t('Leaders', 'தலைமைக் குழு'), t('Names, photos and a few words about each person', 'பெயர்கள், படங்கள், ஒவ்வொருவரைப் பற்றிய சில வரிகள்'), () => go({ view: 'leaders' })), tile(t(...NUMBERS), t('Such as people supported or programs conducted', 'பயனடைந்தவர்கள், நடத்திய நிகழ்ச்சிகள் போன்றவை'), () => go({ view: 'counters' })), tile(t(...SHOW_HIDE), t('Leadership, inspiring leaders and partners', 'தலைமைக் குழு, ஊக்கமளிக்கும் தலைவர்கள், கூட்டாளர்கள்'), () => go({ view: 'sections' }))));
  const [l, q] = input(t('Find the words you want to change', 'மாற்ற விரும்பும் சொற்களைத் தேடுங்கள்'), { type: 'search', oninput: () => {
    const on = q.value.trim().length > 1, found = on ? find(q.value) : []; tiles.hidden = on; list.hidden = !found.length; none.textContent = on && !found.length ? t('These words were not found. Try fewer words.', 'இந்தச் சொற்கள் கிடைக்கவில்லை. குறைவான சொற்களை முயலுங்கள்.') : '';
    list.replaceChildren(...found.slice(0, 20).map((x) => h('li', {}, h('button', { type: 'button', className: 'item', onclick: () => go({ view: 'part', id: x.pg.id, part: x.pg.parts.indexOf(x.p), at: x.f.place }) }, h('div', {}, h('b', {}, both(x.pg, x.p)), h('span', { className: 'note' }, cut(x.text)))))));
  } }, t('Type a few words exactly as you see them on the website, in English or Tamil', 'இணையதளத்தில் உள்ளபடியே சில சொற்களை ஆங்கிலத்திலோ தமிழிலோ எழுதுங்கள்'));
  return [h('h1', {}, t('Page text', 'பக்க உரை')), h('div', { className: 'card' }, l), none, list, tiles];
}
function page({ id }) {
  if (!D) return missingWords(); const pg = PAGES.find((x) => x.id === id);
  return [back('text', t('All pages', 'எல்லாப் பக்கங்களும்')), h('h1', {}, t(...pg.name)), h('p', { className: 'note' }, t('The parts are in the same order as on the page. Choose one to change it.', 'பக்கத்தில் உள்ள அதே வரிசையில் பகுதிகள் உள்ளன. மாற்ற ஒன்றைத் தேர்ந்தெடுங்கள்.')),
    h('ul', { className: 'list', style: 'margin-top:18px' }, pg.parts.map((p, i) => {
      const fs = fieldsOf(p), changed = fs.some((f) => ['en', 'ta'].some((l) => S.text[l][f.place] != null)), name = partName(p), body = fs.map((f) => toText(now(lang(), f.place), 'words')).filter((x) => x && x !== name);
      return h('li', {}, h('button', { type: 'button', className: 'item', onclick: () => go({ view: 'part', id, part: i }) }, h('div', {}, h('b', {}, name), h('span', { className: 'note' }, cut(body.sort((a, b) => b.length - a.length)[0] || '')), changed && h('span', { className: 'tags' }, h('span', { className: 'tag on' }, t('Changed', 'மாற்றப்பட்டது'))))));
    }))];
}
const HOW = { words: null, line: null, long: null, list: () => t('One on each line.', 'ஒவ்வொரு வரியிலும் ஒன்று.'), paras: () => t('Leave an empty line to start a new paragraph.', 'புதிய பத்திக்கு ஒரு வரியைக் காலியாக விடுங்கள்.') };
function partForm({ id, part: i, at }) {
  if (!D) return missingWords();
  const pg = PAGES.find((x) => x.id === id), p = pg.parts[i], er = errP(), boxes = [], sw = switchOf(p.places[0]);
  const rows = fieldsOf(p).map((f) => {
    const one = (l) => {
      const v = toText(now(l, f.place), f.kind), orig = toText(first(l, f.place), f.kind), short = f.kind === 'line' || f.kind === 'words';
      const again = h('button', { type: 'button', className: 'link small', onclick: () => { box.value = orig; upd(); } }, t('Put the original words back', 'முதலில் இருந்த உரையை வை'));
      const gone = h('p', { className: 'note', hidden: true, role: 'status' }, MAY_BE_EMPTY.test(f.place) ? t('Empty: visitors will not see this notice.', 'காலி: பார்வையாளர்களுக்கு இந்த அறிவிப்பு தெரியாது.') : t('Empty: the original words will be shown again.', 'காலி: முதலில் இருந்த உரை மீண்டும் காட்டப்படும்.'));
      const upd = () => { mark(true); again.hidden = box.value.trim() === orig; gone.hidden = !!box.value.trim() || !orig; };
      const [lab, box] = input(l === 'en' ? t('English', 'ஆங்கிலம்') : t('Tamil', 'தமிழ்'), { lang: l, value: v, oninput: upd, maxLength: short ? Math.max(80, Math.round(orig.length * 2.5)) : 3000, ...(short ? {} : { rows: Math.min(12, Math.max(4, Math.ceil(v.length / 42) + v.split('\n').length)) }) });
      again.hidden = v === orig; gone.hidden = !!v || !orig; boxes.push({ f, l, box, before: v, was: wasNow(l, f) }); return h('div', {}, lab, gone, again);
    };
    return h('fieldset', { className: 'field', id: 'f-' + f.place }, h('legend', {}, f.label), HOW[f.kind] && h('p', { className: 'note' }, HOW[f.kind]()), h('div', { className: 'two' }, one('en'), one('ta')));
  });
  const edits = () => boxes.filter((b) => b.box.value.trim() !== b.before.trim()).map((b) => change(b.l, b.f, b.box.value, b.was));
  const nothing = () => { er.textContent = t('You have not changed anything yet.', 'நீங்கள் இன்னும் எதையும் மாற்றவில்லை.'); };
  const save = (e) => {
    const b = e.currentTarget; return busy(b, er, async () => {
      const c = edits(); if (!c.length) return nothing();
      if (uneven(c)) throw new Error(uneven(c));
      const one = c.find((x) => x.value != null && !c.some((y) => y.path === x.path && y.lang !== x.lang));
      if (one && !(await sure(one.lang === 'en' ? t('Is the Tamil still right?', 'தமிழ் உரை இன்னும் சரியா?') : t('Is the English still right?', 'ஆங்கில உரை இன்னும் சரியா?'), one.lang === 'en' ? t('You changed the English words but not the Tamil. Tamil visitors will still see the old words.', 'ஆங்கில உரையை மாற்றினீர்கள்; தமிழை மாற்றவில்லை. தமிழ்ப் பார்வையாளர்களுக்குப் பழைய உரையே தெரியும்.') : t('You changed the Tamil words but not the English. English visitors will still see the old words.', 'தமிழ் உரையை மாற்றினீர்கள்; ஆங்கிலத்தை மாற்றவில்லை. ஆங்கிலப் பார்வையாளர்களுக்குப் பழைய உரையே தெரியும்.'), t('Yes, save', 'ஆம், சேமி'), 'main'))) return;
      await api(...saveWords(pg, p, c)); mark(false, { view: 'page', id }); await refresh(); scrollTo(0, 0); toast(t('Saved. The new words are on the website.', 'சேமிக்கப்பட்டது. புதிய உரை இணையதளத்தில் உள்ளது.'));
    });
  };
  if (at) setTimeout(() => { const e = document.getElementById('f-' + at); if (e) { e.scrollIntoView({ block: 'center' }); e.querySelector(`[lang=${lang()}]`).focus({ preventScroll: true }); } });
  return [back({ view: 'page', id }, t(...pg.name)), h('h1', {}, partName(p)), p.note && h('p', { className: 'note' }, t(...p.note)), hiddenNote(sw),
    h('form', { className: 'card', onsubmit: (e) => e.preventDefault() }, rows, p.places[0] === 'about.leadership' && h('p', { className: 'field' }, h('button', { type: 'button', className: 'btn', onclick: () => go({ view: 'leaders' }) }, t('Change the people shown here', 'இங்கே உள்ள நபர்களை மாற்று'))), er,
      h('div', { className: 'bar' }, h('button', { type: 'button', className: 'btn', onclick: () => { er.textContent = ''; const c = edits(); return c.length ? preview(pg.url, { text: withChanges(c), shown: alsoShown(sw) }, lookFor(c)) : nothing(); } }, t('See how it looks', 'எப்படித் தெரியும் எனப் பார்')), h('button', { type: 'button', className: 'btn main', onclick: save }, t('Save on the website', 'இணையதளத்தில் சேமி'))))].filter(Boolean);
}

/* ---------- contact details and links ---------- */
export const SOCIAL = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['x', 'X (Twitter)'], ['linkedin', 'LinkedIn'], ['whatsapp', 'WhatsApp']];
export const infoNow = () => ({ email: S.info.email || D.info.email, office: S.info.office || D.info.office, social: { ...S.info.social } });
export const INFO_TITLE = { en: 'Contact details and links', ta: 'தொடர்பு விவரங்கள், இணைப்புகள்' };
/** People often copy addresses without https:// */
export const asLink = (v) => { const s = v.trim().replace(/^http:\/\//i, 'https://'); return s && !/^[a-z]+:/i.test(s) ? 'https://' + s : s; };
const ORIGINAL = () => t('If you leave this empty, the original one is shown.', 'காலியாக விட்டால், முதலில் இருந்தது காட்டப்படும்.');
function infoForm() {
  if (!D) return missingWords();
  const was = S.info, v = infoNow(), touch = () => mark(true), er = errP(), field = (...a) => { const [l, i] = input(a[0], { oninput: touch, ...a[1] }, a[2]); return [h('div', { className: 'field' }, l), i]; };
  const [a, email] = field(t('Email shown to visitors', 'பார்வையாளர்களுக்குக் காட்டப்படும் மின்னஞ்சல்'), { value: v.email, inputMode: 'email', maxLength: 120 }, t('Shown on the Contact page and at the bottom of every page. Messages from the contact form do not go to this address: you find them under Messages.', 'தொடர்புப் பக்கத்திலும் ஒவ்வொரு பக்கத்தின் கீழும் காட்டப்படும். தொடர்புப் படிவச் செய்திகள் இந்த முகவரிக்கு வராது; அவற்றை “செய்திகள்” பகுதியில் காணலாம்.') + ' ' + ORIGINAL());
  const [b, office] = field(t('Registered office', 'பதிவு அலுவலகம்'), { value: v.office.join('\n'), rows: 4, maxLength: 600, style: 'min-height:120px' }, ORIGINAL());
  const soc = SOCIAL.map(([k, n]) => [k, ...field(n, { value: v.social[k] || '', inputMode: 'url', maxLength: 400 })]);
  const value = () => ({ email: email.value.trim(), office: office.value.split('\n').map((x) => x.trim()).filter(Boolean), social: Object.fromEntries(soc.map(([k, , i]) => [k, asLink(i.value)]).filter(([, u]) => u)) });
  return [back('text', t('Page text', 'பக்க உரை')), h('h1', {}, t(INFO_TITLE.en, INFO_TITLE.ta)), h('form', { className: 'card', onsubmit: (e) => e.preventDefault() }, a, b, h('h2', {}, t('Social media', 'சமூக ஊடகம்')), h('p', { className: 'note' }, t('Paste the link of each page NGF has. Empty ones are not shown.', 'NGF-இன் ஒவ்வொரு பக்கத்தின் இணைப்பையும் ஒட்டுங்கள். காலியானவை காட்டப்படாது.')), h('div', { className: 'two' }, soc.map((x) => x[1])), er,
    h('div', { className: 'bar' }, h('button', { type: 'button', className: 'btn', onclick: () => preview('/contact', { info: value() }, () => value().email) }, t('See how it looks', 'எப்படித் தெரியும் எனப் பார்')), h('button', { type: 'button', className: 'btn main', onclick: (e) => { const btn = e.currentTarget; busy(btn, er, async () => { await api('info', { was, value: value(), title: INFO_TITLE }); mark(false, 'text'); await refresh(); scrollTo(0, 0); toast(t('Saved. It is on the website now.', 'சேமிக்கப்பட்டது. இப்போது இணையதளத்தில் உள்ளது.')); }); } }, t('Save on the website', 'இணையதளத்தில் சேமி'))))];
}

/* ---------- leaders ---------- */
export const leadersNow = () => structuredClone(S.leaders) || D.en.about.leadership.people.map((_, i) => ({ ...Object.fromEntries(['name', 'role'].map((k) => [k, { en: now('en', `about.leadership.people.${i}.${k}`), ta: now('ta', `about.leadership.people.${i}.${k}`) }])), bio: { en: '', ta: '' }, photo: null }));
const nameIn = (w) => w[lang()] || w.en || w.ta;
const saveLeaders = async (was, list, name, done) => { await api('leaders', { was, value: list, title: name }); mark(false, { view: 'leaders' }); await refresh(); toast(done); };
function leaders() {
  if (!D) return missingWords(); const was = S.leaders, list = leadersNow();
  return [back('text', t('Page text', 'பக்க உரை')), h('h1', {}, t('Leaders', 'தலைமைக் குழு')), h('p', { className: 'note' }, t('Shown on About Us and on Impact & Transparency.', 'எங்களைப் பற்றி, தாக்கம் & வெளிப்படைத்தன்மை பக்கங்களில் காட்டப்படும்.')), hiddenNote('leaders'),
    h('ul', { className: 'list', style: 'margin-top:18px' }, list.map((p, i) => { const er = errP(); return h('li', { className: 'item' }, p.photo ? h('img', { src: photoUrl(p.photo), alt: '' }) : h('span', { className: 'nophoto' }, t('No photo', 'படம் இல்லை')), h('div', {}, h('b', {}, nameIn(p.name)), h('span', { className: 'note' }, nameIn(p.role)), er),
      i > 0 && h('button', { type: 'button', className: 'link', onclick: (e) => busy(e.currentTarget, er, async () => { const n = [...list]; n.splice(i - 1, 0, n.splice(i, 1)[0]); await saveLeaders(was, n, p.name, t('Moved.', 'நகர்த்தப்பட்டது.')); }) }, t('Move up', 'மேலே நகர்த்து')), h('button', { type: 'button', className: 'btn', onclick: () => go({ view: 'leader', i }) }, t('Change', 'மாற்று'))); })),
    list.length < 12 && h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn main', onclick: () => go({ view: 'leader', i: list.length }) }, t('Add a person', 'நபரைச் சேர்')))].filter(Boolean);
}
function leader({ i }) {
  if (!D) return missingWords();
  const was = S.leaders, list = leadersNow(), old = list[i], p = old || { name: {}, role: {}, bio: {}, photo: null }, er = errP(), f = {}; let pic = p.photo;
  const two = (k, en, ta, small, props) => h('fieldset', { className: 'field' }, h('legend', {}, t(en, ta)), small && h('p', { className: 'note' }, small), h('div', { className: 'two' }, ['en', 'ta'].map((l) => { const [lab, box] = input(l === 'en' ? t('English', 'ஆங்கிலம்') : t('Tamil', 'தமிழ்'), { lang: l, value: p[k][l] || '', oninput: () => mark(true), ...props }); f[k + l] = box; return h('div', {}, lab); })));
  const shot = h('div', { className: 'shot' }), draw = () => shot.replaceChildren(...[pic && h('img', { src: photoUrl(pic), alt: '' }), h('button', { type: 'button', className: 'btn', onclick: async (e) => { const b = e.currentTarget, file = await choosePhoto(); if (file) await busy(b, er, async () => { b.textContent = t('Sending the photo…', 'படம் அனுப்பப்படுகிறது…'); try { pic = await sendPhoto(file); mark(true); } finally { draw(); } }); } }, pic ? t('Choose another photo', 'வேறு படத்தைத் தேர்ந்தெடு') : t('Choose a photo', 'படத்தைத் தேர்ந்தெடு')), pic && h('button', { type: 'button', className: 'link', onclick: () => { pic = null; mark(true); draw(); } }, t('Remove the photo', 'படத்தை நீக்கு'))].filter(Boolean)); draw();
  const w = (k) => ({ en: f[k + 'en'].value, ta: f[k + 'ta'].value }), value = () => { const n = structuredClone(list); n[i] = { name: w('name'), role: w('role'), bio: w('bio'), photo: pic }; return n; };
  return [back({ view: 'leaders' }, t('Leaders', 'தலைமைக் குழு')), h('h1', {}, old ? nameIn(p.name) : t('Add a person', 'நபரைச் சேர்')), h('form', { className: 'card', onsubmit: (e) => e.preventDefault() }, h('p', { className: 'lbl' }, t('Photo', 'படம்')), shot, two('name', 'Name', 'பெயர்', t('If one language is empty, visitors see the other one.', 'ஒரு மொழி காலியாக இருந்தால், மற்ற மொழி காட்டப்படும்.'), { maxLength: 80 }), two('role', 'Role', 'பொறுப்பு', null, { maxLength: 120 }), two('bio', 'About this person', 'இவரைப் பற்றி', null, { rows: 6, maxLength: 3000 }), er,
    h('div', { className: 'bar' }, h('button', { type: 'button', className: 'btn', onclick: () => preview('/about', { leaders: value(), shown: alsoShown('leaders') }, (l) => w('name')[l] || w('name').en || w('name').ta) }, t('See how it looks', 'எப்படித் தெரியும் எனப் பார்')), h('button', { type: 'button', className: 'btn main', onclick: (e) => busy(e.currentTarget, er, () => saveLeaders(was, value(), w('name'), t('Saved. It is on the website now.', 'சேமிக்கப்பட்டது. இப்போது இணையதளத்தில் உள்ளது.'))) }, t('Save on the website', 'இணையதளத்தில் சேமி')),
      old && list.length > 1 && h('button', { type: 'button', className: 'link', style: 'color:#a61b1b', onclick: async (e) => { const b = e.currentTarget; if (await sure(t(`Remove ${nameIn(p.name)}?`, `${nameIn(p.name)} அவர்களை நீக்கவா?`), t('They are no longer shown on the website. You can bring them back under “Undo a change”.', 'இணையதளத்தில் இனி காட்டப்படமாட்டார். “மாற்றத்தைத் திரும்பப் பெறு” பகுதியில் மீட்கலாம்.'), t('Remove', 'நீக்கு'))) busy(b, er, () => saveLeaders(was, list.filter((_, n) => n !== i), p.name, t('Removed.', 'நீக்கப்பட்டது.'))); } }, t('Remove', 'நீக்கு'))))];
}

/* ---------- numbers on the home page ---------- */
const NUMBERS = ['Numbers on the home page', 'முகப்புப் பக்க எண்கள்'];
function counters() {
  const was = S.counters, list = was.length ? structuredClone(was) : [{ number: '', plus: false, label: {} }], er = errP(), rows = h('div');
  const draw = () => rows.replaceChildren(...list.map((x, i) => {
    const put = (f) => (e) => { f(e.currentTarget); mark(true); };
    const [a] = input(t('Number', 'எண்'), { inputMode: 'numeric', maxLength: 13, value: String(x.number), oninput: put((b) => { x.number = b.value; }) }), [b] = input(t('What it counts, in English', 'எதன் எண்ணிக்கை, ஆங்கிலத்தில்'), { lang: 'en', maxLength: 80, value: x.label.en || '', placeholder: 'People supported', oninput: put((e) => { x.label.en = e.value; }) }), [c] = input(t('What it counts, in Tamil', 'எதன் எண்ணிக்கை, தமிழில்'), { lang: 'ta', maxLength: 80, value: x.label.ta || '', placeholder: 'பயனடைந்தவர்கள்', oninput: put((e) => { x.label.ta = e.value; }) });
    return h('fieldset', { className: 'field' }, h('legend', {}, t(`Number ${i + 1}`, `எண் ${i + 1}`)), h('div', { style: 'max-width:260px' }, a), h('label', { style: 'display:flex;gap:10px;align-items:center;margin:8px 0;font-weight:400' }, h('input', { type: 'checkbox', checked: x.plus, style: 'width:22px;height:22px;min-height:0;margin:0', onchange: put((e) => { x.plus = e.checked; }) }), t('Show + after it (“more than”)', 'அதன் பின் + காட்டு (“அதற்கு மேல்”)')), h('div', { className: 'two' }, b, c),
      h('button', { type: 'button', className: 'link', style: 'color:#a61b1b', onclick: () => { list.splice(i, 1); mark(true); draw(); } }, t('Remove', 'நீக்கு')));
  }), list.length < 6 ? h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn', onclick: () => { list.push({ number: '', plus: false, label: {} }); draw(); } }, t('Add a number', 'எண்ணைச் சேர்'))) : '');
  draw();
  /** People write 1,500 or 1 500. Rows left completely empty are ignored. */
  const value = () => list.filter((x) => String(x.number).trim() || x.label.en?.trim() || x.label.ta?.trim()).map((x) => { const n = String(x.number).replace(/[,\s]/g, ''); return { number: /^\d+$/.test(n) ? Number(n) : 0, plus: x.plus, label: { en: x.label.en || '', ta: x.label.ta || '' } }; });
  return [back('text', t('Page text', 'பக்க உரை')), h('h1', {}, t(...NUMBERS)), h('p', { className: 'note' }, t('Only use numbers NGF can prove. Without any numbers, visitors do not see this part.', 'NGF உறுதிப்படுத்தக்கூடிய எண்களை மட்டும் பயன்படுத்துங்கள். எண்கள் இல்லையெனில் பார்வையாளர்களுக்கு இந்தப் பகுதி தெரியாது.')), h('form', { className: 'card', onsubmit: (e) => e.preventDefault() }, rows, er,
    h('div', { className: 'bar' }, h('button', { type: 'button', className: 'btn', onclick: () => preview('/', { counters: value() }, (l) => { const x = value()[0]; return x && (x.label[l] || x.label.en || x.label.ta); }) }, t('See how it looks', 'எப்படித் தெரியும் எனப் பார்')),
      h('button', { type: 'button', className: 'btn main', onclick: (e) => busy(e.currentTarget, er, async () => { await api('counters', { was, value: value(), title: { en: NUMBERS[0], ta: NUMBERS[1] } }); mark(false, 'text'); await refresh(); scrollTo(0, 0); toast(t('Saved. It is on the website now.', 'சேமிக்கப்பட்டது. இப்போது இணையதளத்தில் உள்ளது.')); }) }, t('Save on the website', 'இணையதளத்தில் சேமி'))))];
}
/* ---------- sections that can be hidden ---------- */
const SHOW_HIDE = ['Show or hide sections', 'பகுதிகளைக் காட்டு அல்லது மறை'];
/** The same names as in OPTIONAL in server.py: name, what it is, the places of its words. */
const SWITCHES = {
  leaders: [['Leadership', 'தலைமைக் குழு'], ['The people behind NGF, on About Us. Their names stay in the Board of Directors list on Impact & Transparency.', 'எங்களைப் பற்றி பக்கத்தில் உள்ள NGF தலைமைக் குழு. அவர்களின் பெயர்கள் தாக்கம் & வெளிப்படைத்தன்மை பக்கத்தின் இயக்குநர்கள் பட்டியலில் தொடர்ந்து இருக்கும்.'], /^about\.leadership$/],
  inspire: [['Leaders Who Inspire Change', 'ஊக்கமளிக்கும் தலைவர்கள்'], ['The part about inspiring leaders, on About Us.', 'எங்களைப் பற்றி பக்கத்தில் உள்ள ஊக்கமளிக்கும் தலைவர்கள் பகுதி.'], /^about\.inspire$/],
  partners: [['Partners', 'கூட்டாளர்கள்'], ['The Partnerships part of the home page, and the Our Partners page. The website team adds the partners’ names and logos.', 'முகப்புப் பக்கத்தின் கூட்டாண்மைப் பகுதியும், எங்கள் கூட்டாளர்கள் பக்கமும். கூட்டாளர்களின் பெயர்களையும் லோகோக்களையும் இணையதளக் குழு சேர்க்கும்.'], /^(home\.partners|partners\.)/],
};
const switchOf = (place) => Object.keys(SWITCHES).find((k) => SWITCHES[k][2].test(place));
/** A preview also shows the section being changed, even while it is hidden. */
const alsoShown = (k) => (k ? [...S.shown, k] : S.shown);
const hiddenNote = (k) => (k && !S.shown.includes(k) ? h('p', { className: 'note', style: 'margin-top:10px' }, h('span', { className: 'tag warn' }, t('Hidden', 'மறைக்கப்பட்டுள்ளது')), ' ', t('Visitors do not see this now.', 'பார்வையாளர்களுக்கு இது இப்போது தெரியாது.'), ' ', h('button', { type: 'button', className: 'link', onclick: () => go({ view: 'sections' }) }, t(...SHOW_HIDE))) : '');
function sections() {
  return [back('text', t('Page text', 'பக்க உரை')), h('h1', {}, t(...SHOW_HIDE)), h('p', { className: 'note' }, t('Hiding a section deletes nothing. Its words and photos are kept for when you show it again.', 'ஒரு பகுதியை மறைப்பதால் எதுவும் நீக்கப்படாது. மீண்டும் காட்டும்போது அதன் உரையும் படங்களும் அப்படியே இருக்கும்.')),
    h('ul', { className: 'list', style: 'margin-top:18px' }, Object.entries(SWITCHES).map(([k, [name, about]]) => {
      const on = S.shown.includes(k), was = S.shown, er = errP();
      const flip = (e) => busy(e.currentTarget, er, async () => {
        await api('shown', { was, value: on ? was.filter((x) => x !== k) : [...was, k], title: on ? { en: `Hid the section “${name[0]}”`, ta: `“${name[1]}” பகுதி மறைக்கப்பட்டது` } : { en: `Showed the section “${name[0]}”`, ta: `“${name[1]}” பகுதி காட்டப்பட்டது` } });
        await refresh(); toast(on ? t('Hidden. Visitors no longer see it.', 'மறைக்கப்பட்டது. பார்வையாளர்களுக்கு இனி தெரியாது.') : t('It is on the website now.', 'இப்போது இணையதளத்தில் உள்ளது.'));
      });
      return h('li', { className: 'item', style: 'flex-wrap:wrap' }, h('div', { style: 'flex-basis:260px' }, h('b', {}, t(...name)), h('span', { className: 'note' }, t(...about)), h('span', { className: 'tags' }, h('span', { className: on ? 'tag on' : 'tag warn' }, on ? t('On the website', 'இணையதளத்தில் உள்ளது') : t('Hidden', 'மறைக்கப்பட்டுள்ளது'))), er),
        h('button', { type: 'button', className: on ? 'btn' : 'btn main', 'aria-label': `${on ? t('Hide', 'மறை') : t('Show', 'காட்டு')}: ${t(...name)}`, onclick: flip }, on ? t('Hide', 'மறை') : t('Show on the website', 'இணையதளத்தில் காட்டு')));
    }))];
}
export const VIEWS = { text: textHome, page, part: partForm, info: infoForm, leaders, leader, counters, sections };
