// NGF's approval of the Tamil text that was added in December 2026.
import { api, busy, errP, go, h, input, mark, refresh, S, sure, t, toast } from './app.js';
import { change, hasWords, now, toText, wasNow } from './text.js';

/** On the website: [number, English, place]. A correction is on the website at once. */
const SITE = [
  [['Main menu', 'முதன்மைப் பட்டி'], [
    [1, 'Topics', 'common.topicsLabel'], [2, 'Who We Are', 'menuTopics.about.0.label'], [3, 'Vision & Mission', 'menuTopics.about.1.label'], [4, 'Our Values', 'menuTopics.about.2.label'], [5, 'Leadership', 'menuTopics.about.3.label'], [6, 'Inspiring Leaders', 'menuTopics.about.4.label'],
    [7, 'Education & Youth', 'menuTopics.initiatives.0.label'], [8, 'Livelihood', 'menuTopics.initiatives.1.label'], [9, 'Community', 'menuTopics.initiatives.2.label'], [10, 'Flagship Initiatives', 'menuTopics.initiatives.3.label'],
    [11, 'Six Steps', 'menuTopics.approach.0.label'], [12, 'Full Journey', 'menuTopics.approach.1.label'], [13, 'Get Involved', 'menuTopics.approach.2.label']]],
  [['When a page does not load', 'பக்கம் திறக்காதபோது'], [
    [14, 'This page could not be loaded', 'common.loadError.title'], [15, 'The internet connection may have been interrupted. Please check it and try again.', 'common.loadError.text'], [16, 'Try again', 'common.loadError.button']]],
  [['Forms and privacy policy', 'படிவங்களும் தனியுரிமைக் கொள்கையும்'], [
    [17, 'Copy the message', 'contact.form.copyMessage'], [18, 'Back to the form', 'contact.form.backToForm'], [19, 'Please paste your message here. You can copy it from the NGF website.', 'contact.form.tooLong'],
    [20, 'We do not use advertising or analytics cookies. Your browser remembers your language choice (English or Tamil) on your own device so the site opens in the same language next time. It also keeps a copy of the public text of this site, so pages open on slow connections.', 'privacy.sections.1.paragraphs']]],
];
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
/** Better wording to choose from: number → [words to replace, new words, reason]. */
const BETTER = {
  16: ['மீண்டும் முயற்சி செய்', 'மீண்டும் முயற்சிக்கவும்', ['More polite, and matches number 15', 'மரியாதையானது; எண் 15 உடன் பொருந்துகிறது']],
  20: ['தளத்தின் பொது உரையின்', 'தளத்தில் உள்ள உரையின்', ['“பொது உரை” can also mean a public speech', '“பொது உரை” என்பது மேடைப் பேச்சையும் குறிக்கலாம்']],
  28: ['உள்ளேயே இரு', 'வெளியேற வேண்டாம்', ['More polite and clearer', 'மரியாதையானது, தெளிவானது']],
};
const GROUPS = [...SITE.map(([name, list]) => ({ name, items: list.map(([n, en, place]) => ({ n, en, place, kind: place.endsWith('paragraphs') ? 'paras' : 'line' })) })),
  { name: ['Control panel', 'கட்டுப்பாட்டுப் பலகம்'], items: PANEL.map(([n, en, ta]) => ({ n, en, ta })) }];
const ALL = GROUPS.flatMap((g) => g.items);

const answer = (x) => S.approvals[x.n];
const shown = (x) => (x.place ? toText(now('ta', x.place), x.kind) : answer(x)?.text ?? x.ta);
/** Words that were changed on the website after they were approved must be approved again. */
const approved = (x) => answer(x)?.text === shown(x);
const waiting = () => ALL.filter((x) => !approved(x));
const better = (x) => { const b = BETTER[x.n], s = shown(x); return b && s.includes(b[0]) ? s.replace(b[0], b[1]) : ''; };
/** For the home screen. */
export const toApprove = () => (hasWords() && S.approvals ? waiting().length : 0);

const day = (at) => new Date(at * 1000).toLocaleDateString(t('en-IN', 'ta-IN'), { day: 'numeric', month: 'short', year: 'numeric' });

export function approve() {
  if (!hasWords()) return [h('h1', {}, t('Approve the Tamil text', 'தமிழ் உரைக்கு ஒப்புதல்')), h('p', { className: 'card' }, t('The page text could not be loaded. Check the internet and open the panel again.', 'பக்க உரையை ஏற்ற முடியவில்லை. இணையத்தைச் சரிபார்த்து, பலகத்தை மீண்டும் திறங்கள்.'))];
  const cards = new Map(), typed = new Set(), sum = h('p', { className: 'card', role: 'status' }), rest = h('div'), er = errP();
  const save = async (list, changes) => {
    await api('approve', { items: list.map(({ x, text }) => ({ n: x.n, text, seen: answer(x)?.at ?? 0 })), changes, title: { en: 'Tamil text approval', ta: 'தமிழ் உரை ஒப்புதல்' } });
    for (const { x } of list) typed.delete(x.n);
    mark(typed.size > 0); await refresh(true);
    for (const { x } of list) { const c = card(x); cards.get(x.n).replaceWith(c); cards.set(x.n, c); }
    total();
  };
  /** On to the next one that still waits. */
  const next = (x) => { const y = ALL.find((o) => o.n > x.n && !approved(o)) || waiting()[0]; (y ? cards.get(y.n).querySelector('button') : sum).focus(); };

  function total() {
    const w = waiting(), plain = w.filter((x) => !better(x) && !typed.has(x.n));
    sum.tabIndex = -1; sum.textContent = w.length ? t(`${ALL.length - w.length} of ${ALL.length} approved.`, `${ALL.length}-இல் ${ALL.length - w.length} ஒப்புதல் அளிக்கப்பட்டது.`) : t('All approved. Thank you!', 'எல்லாவற்றுக்கும் ஒப்புதல் அளிக்கப்பட்டது. நன்றி!');
    rest.replaceChildren(...(plain.length < 2 ? [] : [h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn', onclick: async (e) => {
      const b = e.currentTarget;
      if (await sure(t(`Approve ${plain.length} texts as they are?`, `${plain.length} உரைகளுக்கும் அப்படியே ஒப்புதல் அளிக்கவா?`), t('Please do this only after reading all of them. Texts with a suggestion are left for you to decide.', 'எல்லாவற்றையும் படித்த பிறகு மட்டும் இதைச் செய்யுங்கள். பரிந்துரை உள்ள உரைகளை நீங்கள் தனியாக முடிவு செய்யலாம்.'), t('Approve all', 'எல்லாவற்றுக்கும் ஒப்புதல்'), 'main')) busy(b, er, async () => { await save(plain.map((x) => ({ x, text: shown(x) })), []); toast(t('Approved.', 'ஒப்புதல் அளிக்கப்பட்டது.')); });
    } }, t(`I have read them all: approve the remaining ${plain.length}`, `எல்லாவற்றையும் படித்தேன்: மீதமுள்ள ${plain.length}-க்கு ஒப்புதல்`))), er]));
  }

  function card(x) {
    const text = shown(x), was = x.place ? wasNow('ta', { place: x.place }) : null, ok = approved(x), b = better(x), e2 = errP(), id = `t${x.n}`;
    const send = (words) => async (e) => busy(e.currentTarget, e2, async () => {
      const v = words().trim().replace(/\s*\n\s*/g, ' '); if (!v) throw new Error(t('Write the Tamil words first.', 'முதலில் தமிழ் உரையை எழுதுங்கள்.'));
      const edited = v !== text;
      await save([{ x, text: v }], edited && x.place ? [change('ta', x, v, was)] : []);
      toast(!edited ? t('Approved.', 'ஒப்புதல் அளிக்கப்பட்டது.') : x.place ? t('Saved. The website shows the new words now.', 'சேமிக்கப்பட்டது. இணையதளத்தில் புதிய உரை இப்போது தெரியும்.') : t('Saved. The website team will put it into the panel.', 'சேமிக்கப்பட்டது. இணையதளக் குழு இதைப் பலகத்தில் சேர்க்கும்.'));
      next(x);
    });
    const btn = (label, f, cls = '') => h('button', { type: 'button', className: 'btn ' + cls, onclick: f, 'aria-describedby': id }, label);
    const acts = h('div', { className: 'row' }), edit = () => {
      const [l, box] = input(t('Tamil', 'தமிழ்'), { rows: 3, lang: 'ta', maxLength: 1500, value: text, style: 'min-height:96px', oninput: () => { typed[box.value.trim() === text ? 'delete' : 'add'](x.n); mark(typed.size > 0); } });
      const f = h('div', { className: 'field' }, l, h('div', { className: 'row' }, btn(t('Save and approve', 'சேமித்து ஒப்புதல் அளி'), send(() => box.value), 'main'), btn(t('Cancel', 'வேண்டாம்'), () => { typed.delete(x.n); mark(typed.size > 0); f.remove(); acts.hidden = false; acts.querySelector('button').focus(); })));
      acts.hidden = true; acts.after(f); box.focus();
    };
    acts.append(...[b && btn(t('Use the suggestion', 'பரிந்துரையைப் பயன்படுத்து'), send(() => b), 'main'), !ok && btn(b ? t('Approve as it is', 'அப்படியே ஒப்புதல் அளி') : t('Approve', 'ஒப்புதல் அளி'), send(() => text), b ? '' : 'main'), btn(t('Edit', 'திருத்து'), edit)].filter(Boolean));
    return h('li', { className: 'card message' }, h('p', { className: 'note', lang: 'en' }, `${x.n}. ${x.en}`), h('p', { id, lang: 'ta', style: 'font-size:20px;margin:8px 0' }, text),
      b && h('p', { className: 'note' }, h('b', {}, t('Suggestion: ', 'பரிந்துரை: ')), h('span', { lang: 'ta' }, BETTER[x.n][1]), ` (${t(...BETTER[x.n][2])})`),
      ok && h('span', { className: 'tags' }, h('span', { className: 'tag on' }, t(`Approved by ${answer(x).who}, ${day(answer(x).at)}`, `ஒப்புதல்: ${answer(x).who}, ${day(answer(x).at)}`))), acts, e2);
  }
  for (const x of ALL) cards.set(x.n, card(x));
  total();
  return [h('button', { type: 'button', className: 'link', onclick: () => go('home') }, '‹ ' + t('Home', 'முகப்பு')), h('h1', {}, t('Approve the Tamil text', 'தமிழ் உரைக்கு ஒப்புதல்')),
    h('p', { className: 'note' }, t('These Tamil texts were written with the help of an AI assistant and need NGF’s approval. Read each one. Approve it, or edit it if the wording is not right.', 'இந்தத் தமிழ் உரைகள் AI உதவியுடன் எழுதப்பட்டவை; NGF-இன் ஒப்புதல் தேவை. ஒவ்வொன்றையும் படியுங்கள். சரியாக இருந்தால் ஒப்புதல் அளியுங்கள்; இல்லையெனில் திருத்துங்கள்.')), sum,
    ...GROUPS.flatMap((g) => [h('h2', {}, t(...g.name)), h('p', { className: 'note', style: 'margin-bottom:12px' }, g.items[0].place ? t('Visitors see these. Your edit is on the website at once.', 'பார்வையாளர்கள் இவற்றைப் பார்ப்பார்கள். உங்கள் திருத்தம் உடனே இணையதளத்தில் வரும்.') : t('Only NGF’s team sees these. The website team puts your edits into the panel later.', 'NGF குழு மட்டுமே இவற்றைப் பார்க்கும். உங்கள் திருத்தங்களை இணையதளக் குழு பின்னர் பலகத்தில் சேர்க்கும்.')), h('ul', { className: 'list' }, g.items.map((x) => cards.get(x.n)))]), rest];
}
