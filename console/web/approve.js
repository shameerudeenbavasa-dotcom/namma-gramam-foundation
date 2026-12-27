// NGF's approval of all Tamil text: the website, leaders, stories and the newest texts of this panel.
import { api, busy, errP, go, h, input, mark, onlyApproves, refresh, S, sure, t, toast } from './app.js';
import { change, first, fromText, hasWords, kindOf, leadersNow, now, PAGES, toText, wasNow } from './text.js';

/** In this panel: [number, English, Tamil]. A correction is kept here until the website team puts it into the panel. */
const PANEL = [
  [21, 'Someone made another change after you opened this list. The list is up to date now. Please look again.', 'நீங்கள் இந்தப் பட்டியலைத் திறந்த பிறகு வேறொருவர் மாற்றம் செய்துள்ளார். பட்டியல் இப்போது புதுப்பிக்கப்பட்டுள்ளது. மீண்டும் பாருங்கள்.'],
  [22, 'Many people are using this right now. Please try again in a minute.', 'இப்போது பலர் பயன்படுத்துகிறார்கள். ஒரு நிமிடம் கழித்து மீண்டும் முயலுங்கள்.'],
  [23, 'Leave the assistant?', 'உதவியாளரை விட்டு வெளியேறவா?'],
  [24, 'What you told the assistant is not saved yet and will be lost.', 'உதவியாளரிடம் நீங்கள் எழுதியது இன்னும் சேமிக்கப்படவில்லை; இழக்கப்படும்.'],
  [25, 'You are still signed in', 'நீங்கள் இன்னும் வெளியேறவில்லை'],
  [26, 'On a shared computer, do not leave until signing out has worked.', 'பலர் பயன்படுத்தும் கணினி என்றால், வெளியேறும் வரை அங்கிருந்து செல்ல வேண்டாம்.'],
  [27, 'Try again', 'மீண்டும் முயல்க'],
  [28, 'Stay signed in', 'உள்ளேயே இரு'],
  [29, 'Nearly full: there is room for (number) more. When it is full, the form on the website stops working. Please delete finished ones.', 'கிட்டத்தட்ட நிரம்பிவிட்டது: இன்னும் (எண்) மட்டுமே சேமிக்க முடியும். நிரம்பினால் இணையதளப் படிவம் வேலை செய்யாது. முடிந்தவற்றை நீக்குங்கள்.'],
  [30, 'Nearly full. Please delete finished ones.', 'கிட்டத்தட்ட நிரம்பிவிட்டது. முடிந்தவற்றை நீக்குங்கள்.'],
  [31, 'Delete all (number) finished ones?', 'முடிந்த (எண்) பதிவுகளையும் நீக்கவா?'],
  [32, 'They are deleted for good. This cannot be undone here.', 'நிரந்தரமாக நீக்கப்படும். இதை இங்கே மீட்க முடியாது.'],
  [33, 'Download the list for Excel first if you want to keep it.', 'வைத்திருக்க விரும்பினால், முதலில் பட்டியலை Excel-க்குப் பதிவிறக்குங்கள்.'],
  [34, 'Delete all', 'எல்லாவற்றையும் நீக்கு'],
  [35, 'Delete all finished ones', 'முடிந்த எல்லாவற்றையும் நீக்கு'],
  [36, 'The English and Tamil lists must have the same number of lines, in the same order. Otherwise a volunteer’s choice is saved wrongly.', 'ஆங்கிலப் பட்டியலிலும் தமிழ்ப் பட்டியலிலும் ஒரே எண்ணிக்கையில், ஒரே வரிசையில் வரிகள் இருக்க வேண்டும். இல்லையெனில் தன்னார்வலரின் தேர்வு தவறாகச் சேமிக்கப்படும்.'],
  [37, 'Empty: visitors will not see this notice.', 'காலி: பார்வையாளர்களுக்கு இந்த அறிவிப்பு தெரியாது.'],
  [38, 'Empty: the original words will be shown again.', 'காலி: முதலில் இருந்த உரை மீண்டும் காட்டப்படும்.'],
  [39, 'If you leave this empty, the original one is shown.', 'காலியாக விட்டால், முதலில் இருந்தது காட்டப்படும்.'],
  [40, '(Alert email) The list is nearly full. Please delete old entries in the panel.', 'பட்டியல் கிட்டத்தட்ட நிரம்பிவிட்டது. பலகத்தில் பழையவற்றை நீக்குங்கள்.'],
];
/** Better wording to choose from: words to replace, new words, reason. */
const BETTER = {
  'common.loadError.button': ['மீண்டும் முயற்சி செய்', 'மீண்டும் முயற்சிக்கவும்', ['More polite', 'மரியாதையானது']],
  'privacy.sections.1.paragraphs': ['தளத்தின் பொது உரையின்', 'தளத்தில் உள்ள உரையின்', ['“பொது உரை” can also mean a public speech', '“பொது உரை” என்பது மேடைப் பேச்சையும் குறிக்கலாம்']],
  28: ['உள்ளேயே இரு', 'வெளியேற வேண்டாம்', ['More polite and clearer', 'மரியாதையானது, தெளிவானது']],
};
/** Made from other words, shown to nobody, or changed on a screen of its own. */
const SKIP = /^home\.hero\.aria$|\.photosNote$|^about\.leadership\.people\./;
const TAMIL = /[\u0b80-\u0bff]/;

/** Everything to approve, by group. key: where the answer is kept. place: page text. own: a leader, a story or an event. Otherwise: text of this panel. */
function groups() {
  const site = (roots) => {
    const out = [];
    const walk = (v, place) => {
      const list = Array.isArray(v) && v.every((x) => typeof x === 'string') && !/\.\d+$/.test(place);
      if (typeof v === 'string' || list) { if (TAMIL.test([v].flat().join('')) && !SKIP.test(place)) { const kind = kindOf(place, v); out.push({ key: place, place, kind, en: toText(now('en', place), kind) }); } } else for (const k of Object.keys(v || {})) walk(v[k], `${place}.${k}`);
    };
    for (const r of roots) walk(first('ta', r), r);
    return out;
  };
  /** Kept outside the page text: the words, where their answer is kept, and whether they are one line. */
  const own = (w, key, line) => (w?.ta ? [{ key, en: w.en, ta: w.ta, own: true, kind: line ? 'line' : 'body' }] : []);
  const people = 'about.leadership.people';
  const leaders = S.leaders ? S.leaders.flatMap((p, i) => ['name', 'role', 'bio'].flatMap((k) => own(p[k], `${people}.${i}.${k}`, k !== 'bio')))
    : leadersNow().flatMap((p, i) => ['name', 'role'].map((k) => ({ key: `${people}.${i}.${k}`, place: `${people}.${i}.${k}`, kind: 'line', en: p[k].en })));
  return [
    ...PAGES.map((p) => ({ name: p.name, url: p.url, items: site(p.id === 'initiatives' ? ['initiatives', 'pillars'] : [p.id]) })),
    { name: ['Menu, footer and buttons', 'பட்டி, அடிப்பகுதி, பொத்தான்கள்'], items: site(['menuTopics', 'nav', 'common', 'footer', 'brand', 'pageTitles']) },
    { name: ['Leaders', 'தலைமைக் குழு'], items: leaders },
    { name: ['Stories on the website', 'இணையதளத்தில் உள்ள கதைகள்'], items: S.stories.filter((s) => s.live).flatMap((s) => [...own(s.title, `story.${s.id}.title`, true), ...own(s.body, `story.${s.id}.body`)]) },
    { name: ['Events on the website', 'இணையதளத்தில் உள்ள நிகழ்வுகள்'], items: S.events.filter((e) => e.live).flatMap((e) => [...own(e.title, `event.${e.id}.title`, true), ...own(e.place, `event.${e.id}.place`, true), ...own(e.body, `event.${e.id}.body`)]) },
    { name: ['Control panel: newest texts', 'கட்டுப்பாட்டுப் பலகம்: புதிய உரைகள்'], panel: true, items: PANEL.map(([n, en, ta]) => ({ key: String(n), en, ta })) },
  ].filter((g) => g.items.length && !(g.panel && onlyApproves()));
}

const answer = (x) => S.approvals[x.key];
const shown = (x) => (x.place ? toText(now('ta', x.place), x.kind) : x.own ? x.ta : answer(x)?.text ?? x.ta);
/** Words that were changed after they were approved must be approved again. */
const approved = (x) => answer(x)?.text === shown(x);
const better = (x) => { const b = BETTER[x.key], s = shown(x); return b && s.includes(b[0]) ? s.replace(b[0], b[1]) : ''; };
/** For the home screen. */
export const toApprove = () => (hasWords() ? groups().flatMap((g) => g.items).filter((x) => !approved(x)).length : 0);

const day = (at) => new Date(at * 1000).toLocaleDateString(t('en-IN', 'ta-IN'), { day: 'numeric', month: 'short', year: 'numeric' });
let opened = null; // the group that was open, for coming back from another screen

export function approve() {
  if (!hasWords()) return [h('h1', {}, t('Approve the Tamil text', 'தமிழ் உரைக்கு ஒப்புதல்')), h('p', { className: 'card' }, t('The page text could not be loaded. Check the internet and open the panel again.', 'பக்க உரையை ஏற்ற முடியவில்லை. இணையத்தைச் சரிபார்த்து, பலகத்தை மீண்டும் திறங்கள்.'))];
  const typed = new Set(), sum = h('p', { className: 'card', role: 'status' }), all = groups(), every = all.flatMap((g) => g.items);
  const total = () => { const n = every.filter(approved).length; sum.textContent = n < every.length ? t(`${n} of ${every.length} approved. You can stop at any time and continue later.`, `${every.length}-இல் ${n} ஒப்புதல் அளிக்கப்பட்டது. எப்போது வேண்டுமானாலும் நிறுத்தி, பிறகு தொடரலாம்.`) : t('All approved. Thank you!', 'எல்லாவற்றுக்கும் ஒப்புதல் அளிக்கப்பட்டது. நன்றி!'); };

  function group(g) {
    const cards = new Map(), count = h('span', { className: 'tag' }), head = h('summary', {}, h('b', {}, t(...g.name)), ' ', count), rest = h('div'), er = errP(), list = h('ul', { className: 'list' }), box = h('details', {}, head);
    const save = async (todo, changes) => {
      await api('approve', { items: todo.map(({ x, text }) => ({ key: x.key, text, seen: answer(x)?.at ?? 0 })), changes, title: { en: `Tamil approval: ${g.name[0]}`, ta: `தமிழ் ஒப்புதல்: ${g.name[1]}` } });
      for (const { x } of todo) typed.delete(x.key);
      mark(typed.size > 0); await refresh(true);
      const fresh = new Map(groups().flatMap((o) => o.items).map((o) => [o.key, o]));
      for (const x of g.items) if (x.own && fresh.has(x.key) && !typed.has(x.key)) x.ta = fresh.get(x.key).ta;
      for (const { x } of todo) { const c = card(x); cards.get(x.key).replaceWith(c); cards.set(x.key, c); }
      tally(); total();
    };
    /** On to the next one that still waits. */
    const next = (x) => { const i = g.items.indexOf(x), y = [...g.items.slice(i + 1), ...g.items.slice(0, i)].find((o) => !approved(o)); (y ? cards.get(y.key).querySelector('button') : head).focus(); };

    function tally() {
      const w = g.items.filter((x) => !approved(x)), plain = w.filter((x) => !better(x) && !typed.has(x.key));
      count.className = w.length ? 'tag' : 'tag on'; count.textContent = w.length ? t(`${g.items.length - w.length} of ${g.items.length} approved`, `${g.items.length}-இல் ${g.items.length - w.length} ஒப்புதல்`) : t('All approved', 'எல்லாம் ஒப்புதல் பெற்றவை');
      rest.replaceChildren(...(plain.length < 2 ? [] : [h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn', onclick: async (e) => {
        const b = e.currentTarget, now_ = plain.filter((x) => !typed.has(x.key));
        if (await sure(t(`Approve ${now_.length} texts as they are?`, `${now_.length} உரைகளுக்கும் அப்படியே ஒப்புதல் அளிக்கவா?`), t('Please do this only after reading all of them. Texts with a suggestion are left for you to decide.', 'எல்லாவற்றையும் படித்த பிறகு மட்டும் இதைச் செய்யுங்கள். பரிந்துரை உள்ள உரைகளை நீங்கள் தனியாக முடிவு செய்யலாம்.'), t('Approve all', 'எல்லாவற்றுக்கும் ஒப்புதல்'), 'main')) busy(b, er, async () => { await save(now_.map((x) => ({ x, text: shown(x) })), []); toast(t('Approved.', 'ஒப்புதல் அளிக்கப்பட்டது.')); head.focus(); });
      } }, t(`I have read this part: approve the remaining ${plain.length}`, `இந்தப் பகுதியைப் படித்தேன்: மீதமுள்ள ${plain.length}-க்கு ஒப்புதல்`))), er]));
    }

    function card(x) {
      const text = shown(x), was = x.own ? x.ta : x.place ? wasNow('ta', x) : null, ok = approved(x), b = better(x), e2 = errP(), id = 'a-' + x.key;
      const tidy = (v) => (x.kind === 'body' ? v.replace(/\r/g, '').trim() : toText(fromText(v, x.kind || 'line'), x.kind || 'line'));
      const send = (words, edited) => (e) => busy(e.currentTarget, e2, async () => {
        const v = edited ? tidy(words()) : text; if (!v) throw new Error(t('Write the Tamil words first.', 'முதலில் தமிழ் உரையை எழுதுங்கள்.'));
        // Each line belongs to the English line at the same place. The website also needs every line to be different.
        if (['list', 'paras'].includes(x.kind) && new Set(fromText(v, x.kind)).size !== fromText(text, x.kind).length) throw new Error(x.kind === 'list' ? t('Please keep the same number of lines, each one different.', 'அதே எண்ணிக்கையில் வரிகள் இருக்க வேண்டும்; ஒவ்வொன்றும் வேறுபட்டிருக்க வேண்டும்.') : t('Please keep the same number of paragraphs, with an empty line between them.', 'அதே எண்ணிக்கையில் பத்திகள் இருக்க வேண்டும்; அவற்றுக்கிடையே ஒரு காலி வரி விடுங்கள்.'));
        const differs = v !== text;
        await save([{ x, text: v }], !differs ? [] : x.own ? [{ lang: 'ta', path: x.key, was, value: v }] : x.place ? [change('ta', x, v, was)] : []);
        toast(!differs ? t('Approved.', 'ஒப்புதல் அளிக்கப்பட்டது.') : x.place || x.own ? t('Saved. The website shows the new words now.', 'சேமிக்கப்பட்டது. இணையதளத்தில் புதிய உரை இப்போது தெரியும்.') : t('Saved. The website team will put it into the panel.', 'சேமிக்கப்பட்டது. இணையதளக் குழு இதைப் பலகத்தில் சேர்க்கும்.'));
        next(x);
      });
      const btn = (label, f, cls = '') => h('button', { type: 'button', className: 'btn ' + cls, onclick: f, 'aria-describedby': id }, label);
      const note = (v) => { typed[v ? 'add' : 'delete'](x.key); mark(typed.size > 0); };
      const acts = h('div', { className: 'row' }), edit = () => {
        const [l, area] = input(t('Tamil', 'தமிழ்'), { rows: 3, lang: 'ta', maxLength: 20000, value: text, style: `min-height:${text.length > 300 ? 260 : 110}px`, oninput: () => note(area.value.trim() !== text) }, x.kind === 'list' ? t('One on each line', 'ஒவ்வொரு வரியிலும் ஒன்று') : null);
        const f = h('div', { className: 'field' }, l, h('div', { className: 'row' }, btn(t('Save and approve', 'சேமித்து ஒப்புதல் அளி'), send(() => area.value, true), 'main'), btn(t('Cancel', 'வேண்டாம்'), () => { note(false); f.remove(); e2.textContent = ''; acts.hidden = false; acts.querySelector('button').focus(); })));
        acts.hidden = true; acts.after(f); area.focus();
      };
      acts.append(...[b && btn(t('Use the suggestion', 'பரிந்துரையைப் பயன்படுத்து'), send(() => b, true), 'main'), !ok && btn(b ? t('Approve as it is', 'அப்படியே ஒப்புதல் அளி') : t('Approve', 'ஒப்புதல் அளி'), send(null, false), b ? '' : 'main'), btn(t('Edit', 'திருத்து'), edit)].filter(Boolean));
      return h('li', { className: 'card message' }, h('p', { className: 'note', lang: 'en', style: 'white-space:pre-line' }, x.en), h('p', { id, lang: 'ta', style: 'font-size:20px;margin:8px 0;white-space:pre-line' }, text),
        b && h('p', { className: 'note' }, h('b', {}, t('Suggestion: ', 'பரிந்துரை: ')), h('span', { lang: 'ta' }, BETTER[x.key][1]), ` (${t(...BETTER[x.key][2])})`),
        ok && h('span', { className: 'tags' }, h('span', { className: 'tag on' }, t(`Approved by ${answer(x).who}, ${day(answer(x).at)}`, `ஒப்புதல்: ${answer(x).who}, ${day(answer(x).at)}`))), acts, e2);
    }
    const fill = () => { if (cards.size) return; for (const x of g.items) cards.set(x.key, card(x)); list.append(...cards.values()); };
    box.ontoggle = () => { if (box.open) { fill(); opened = g.name[0]; } else if (opened === g.name[0]) opened = null; };
    box.append(h('p', { className: 'note', style: 'margin:0 0 12px' }, g.panel ? t('Only NGF’s team sees these. The website team puts your edits into the panel later.', 'NGF குழு மட்டுமே இவற்றைப் பார்க்கும். உங்கள் திருத்தங்களை இணையதளக் குழு பின்னர் பலகத்தில் சேர்க்கும்.') : t('Visitors see these. Your edit is on the website at once.', 'பார்வையாளர்கள் இவற்றைப் பார்ப்பார்கள். உங்கள் திருத்தம் உடனே இணையதளத்தில் வரும்.'),
      g.url && h('a', { href: g.url, target: '_blank', rel: 'noopener', style: 'margin-left:8px' }, t('Open this page', 'இந்தப் பக்கத்தைத் திற'))), list, rest);
    tally(); if (opened === g.name[0]) { box.open = true; fill(); }
    return box;
  }
  total();
  return [!onlyApproves() && h('button', { type: 'button', className: 'link', onclick: () => go('home') }, '‹ ' + t('Home', 'முகப்பு')), h('h1', {}, t('Approve the Tamil text', 'தமிழ் உரைக்கு ஒப்புதல்')),
    h('p', { className: 'note' }, t('This is all the Tamil on the website. Choose a part and read each text. Approve it, or edit it if the wording is not right.', 'இணையதளத்தில் உள்ள எல்லாத் தமிழ் உரைகளும் இங்கே உள்ளன. ஒரு பகுதியைத் தேர்ந்தெடுத்து, ஒவ்வொன்றையும் படியுங்கள். சரியாக இருந்தால் ஒப்புதல் அளியுங்கள்; இல்லையெனில் திருத்துங்கள்.')), sum, h('div', { className: 'parts' }, all.map(group))].filter(Boolean);
}
