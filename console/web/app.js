// NGF control panel. Every label is written as t('English', 'தமிழ்').
import { approve, toApprove } from './approve.js';
import { eventForm, events } from './events.js';
import { openHelp, setupHelp, unsaid } from './helper.js';
import { alertsCard, fullNotes, messages, participants, volunteers } from './messages.js';
import { hasWords, loadWords, VIEWS } from './text.js';

const $ = (id) => document.getElementById(id);
let ui = localStorage.getItem('ngf-console-lang') === 'ta' ? 'ta' : 'en';
export const t = (en, ta) => (ui === 'ta' ? ta : en);
export const lang = () => ui;
export let S = null;
/** Someone whose account is only for approving the Tamil text. The server refuses them everything else. */
export const onlyApproves = () => S?.me.role === 'approver';
let tab = 'home', dirty = false;
/** A number for one new thing, so that saving it again after a lost reply does not add it twice. */
export const newOnce = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join('');
/** Remembers that something typed is not saved yet; after saving, says which screen comes next. */
export const mark = (v, next) => { dirty = v; if (next) tab = next; };

export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (v != null) k in e && k !== 'list' ? (e[k] = v) : e.setAttribute(k, v);
  e.append(...kids.flat().filter((k) => k != null && k !== false));
  return e;
}

export const SECTIONS = [
  ['namma-oor-kathai', 'Namma Oor Kathai', 'நம்ம ஊர் கதை'], ['community-stories', 'Community Stories', 'சமூகக் கதைகள்'],
  ['perspectives', 'Perspectives & Articles', 'பார்வைகள் & கட்டுரைகள்'], ['news', 'News & Updates', 'செய்திகள் & புதுப்பிப்புகள்'],
  ['programs', 'Programs We Conducted (Our Initiatives page)', 'நாங்கள் நடத்திய நிகழ்ச்சிகள் (முன்னெடுப்புகள் பக்கம்)'],
];
export const PICTURES = [
  ['hero', 'Main picture', 'முதன்மைப் படம்', 'The large picture at the top of the home page, and on About Us', 'முகப்புப் பக்கத்தின் மேலே உள்ள பெரிய படம்; எங்களைப் பற்றி பக்கத்திலும் வரும்', 'ngf-hero-background-v4.webp'],
  ['belief', 'Our belief background', 'நம்பிக்கைப் பகுதியின் பின்னணி', 'Behind the quotation on the home page', 'முகப்புப் பக்கத்தில் மேற்கோளுக்குப் பின்னால்', 'ngf-guiding-belief-bg.webp'],
  ['education', 'Education', 'கல்வி', 'Education on the home page and Our Initiatives', 'முகப்பு மற்றும் முன்னெடுப்புகள் பக்கங்களில் கல்விப் பகுதி', 'pillar-education.webp'],
  ['livelihood', 'Livelihood', 'வாழ்வாதாரம்', 'Livelihood on the home page and Our Initiatives', 'முகப்பு மற்றும் முன்னெடுப்புகள் பக்கங்களில் வாழ்வாதாரப் பகுதி', 'pillar-livelihood.webp'],
  ['community', 'Community', 'சமூகம்', 'Community on the home page and Our Initiatives', 'முகப்பு மற்றும் முன்னெடுப்புகள் பக்கங்களில் சமூகப் பகுதி', 'pillar-community.webp'],
  ['storytelling', 'Namma Oor Kathai picture', 'நம்ம ஊர் கதை படம்', 'The storytelling picture on the home page and Our Initiatives', 'முகப்பு மற்றும் முன்னெடுப்புகள் பக்கங்களில் கதை சொல்லும் படம்', 'nok-storytelling.webp'],
];
export const nameOf = (list, id) => { const x = list.find((s) => s[0] === id); return x ? t(x[1], x[2]) : id; };
export const photoUrl = (p) => `/content/uploads/${p.file}`;
export const slotUrl = (id) => (S.images[id] ? photoUrl(S.images[id]) : `/assets/${PICTURES.find((p) => p[0] === id)[5]}`);
export const titleOf = (w) => (w ? w[ui] || w.en || w.ta : '');
const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export { day };

const ERRORS = {
  'wrong-login': () => t('The name or password is not right. Please try again.', 'பெயர் அல்லது கடவுச்சொல் சரியில்லை. மீண்டும் முயலுங்கள்.'),
  wait: () => t('Too many tries. Please wait 15 minutes and try again.', 'பல முறை முயன்றுவிட்டீர்கள். 15 நிமிடம் கழித்து மீண்டும் முயலுங்கள்.'),
  'bad-link': () => t('This link was already used or is too old. Ask for a new one.', 'இந்த இணைப்பு ஏற்கெனவே பயன்படுத்தப்பட்டது அல்லது காலாவதியானது. புதிய இணைப்பைக் கேளுங்கள்.'),
  'short-password': () => t('Use at least 10 letters or numbers.', 'குறைந்தது 10 எழுத்துகள் அல்லது எண்களைப் பயன்படுத்துங்கள்.'),
  'wrong-old': () => t('Your current password is not right.', 'தற்போதைய கடவுச்சொல் சரியில்லை.'),
  'need-title': () => t('Write a title in English or Tamil.', 'ஆங்கிலத்திலோ தமிழிலோ ஒரு தலைப்பை எழுதுங்கள்.'),
  'need-date': () => t('Choose a date.', 'தேதியைத் தேர்ந்தெடுங்கள்.'),
  'end-first': () => t('The last day is before the first day. Please check the dates.', 'கடைசி நாள் முதல் நாளுக்கு முன்னதாக உள்ளது. தேதிகளைச் சரிபாருங்கள்.'),
  'bad-number': () => t('Write a whole number, such as 1500.', '1500 போன்ற ஒரு முழு எண்ணை எழுதுங்கள்.'),
  'need-name': () => t('Write a name of 2 to 40 letters.', '2 முதல் 40 எழுத்துகள் கொண்ட பெயரை எழுதுங்கள்.'),
  'too-long': () => t('This text is too long. Please shorten it.', 'உரை மிக நீளமாக உள்ளது. சுருக்குங்கள்.'),
  'too-big': () => t('This is too large to send. Try a smaller photo or shorter text.', 'இது அனுப்ப முடியாத அளவுக்குப் பெரியது. சிறிய படத்தை அல்லது உரையை முயலுங்கள்.'),
  'not-photo': () => t('This photo cannot be read. Choose a JPG or PNG photo.', 'இந்தப் படத்தைத் திறக்க முடியவில்லை. JPG அல்லது PNG படத்தைத் தேர்ந்தெடுங்கள்.'),
  'bad-email': () => t('This email address is not right. Please check it.', 'இந்த மின்னஞ்சல் முகவரி சரியில்லை. சரிபாருங்கள்.'),
  'bad-web-link': () => t('One of the links is not right. Copy the whole address, starting with https://', 'இணைப்புகளில் ஒன்று சரியில்லை. https:// உடன் தொடங்கும் முழு முகவரியை நகலெடுங்கள்.'),
  'photo-missing': () => t('The photo was not saved. Choose it again.', 'படம் சேமிக்கப்படவில்லை. மீண்டும் தேர்ந்தெடுங்கள்.'),
  changed: () => t('Someone else changed this while you had it open. Copy your words, then reload this page.', 'நீங்கள் திறந்திருந்தபோது வேறொருவர் இதை மாற்றியுள்ளார். உங்கள் உரையை நகலெடுத்து, இந்தப் பக்கத்தை மீண்டும் ஏற்றுங்கள்.'),
  newer: () => t('Someone made another change after you opened this list. The list is up to date now. Please look again.', 'நீங்கள் இந்தப் பட்டியலைத் திறந்த பிறகு வேறொருவர் மாற்றம் செய்துள்ளார். பட்டியல் இப்போது புதுப்பிக்கப்பட்டுள்ளது. மீண்டும் பாருங்கள்.'),
  busy: () => t('Many people are using this right now. Please try again in a minute.', 'இப்போது பலர் பயன்படுத்துகிறார்கள். ஒரு நிமிடம் கழித்து மீண்டும் முயலுங்கள்.'),
  'mail-login': () => t('Gmail did not accept this address and app password. Check both. If the Google password was changed, make a new app password.', 'இந்த முகவரியையும் App password-ஐயும் Gmail ஏற்கவில்லை. இரண்டையும் சரிபாருங்கள். Google கடவுச்சொல் மாற்றப்பட்டிருந்தால், புதிய App password உருவாக்குங்கள்.'),
  'mail-to': () => t('Gmail could not send to one of the addresses. Check who gets the alerts.', 'முகவரிகளில் ஒன்றுக்கு Gmail-ஆல் அனுப்ப முடியவில்லை. யாருக்கு அறிவிப்பு வர வேண்டும் என்பதைச் சரிபாருங்கள்.'),
  'mail-fail': () => t('The email could not be sent just now. Please try again later.', 'இப்போது மின்னஞ்சலை அனுப்ப முடியவில்லை. பிறகு மீண்டும் முயலுங்கள்.'),
  'need-app-password': () => t('Paste the app password of this Gmail address.', 'இந்த Gmail முகவரியின் App password-ஐ ஒட்டுங்கள்.'),
  'not-allowed': () => t('Your account is only for approving the Tamil text.', 'உங்கள் கணக்கு தமிழ் உரைக்கு ஒப்புதல் அளிக்க மட்டுமே.'),
  gone: () => t('This was already deleted.', 'இது ஏற்கெனவே நீக்கப்பட்டது.'),
  yourself: () => t('You cannot do this to your own account.', 'உங்கள் சொந்தக் கணக்கிற்கு இதைச் செய்ய முடியாது.'),
  full: () => t('There is no space left. Ask the website team for help.', 'இடம் நிரம்பிவிட்டது. இணையதளக் குழுவின் உதவியைக் கேளுங்கள்.'),
  offline: () => t('No internet connection. Check it and try again.', 'இணைய இணைப்பு இல்லை. சரிபார்த்து மீண்டும் முயலுங்கள்.'),
};
export const errorText = (code) => (ERRORS[code] || (() => t('Something went wrong. Please try again.', 'ஏதோ தவறு நேர்ந்தது. மீண்டும் முயலுங்கள்.')))();
const fail = (code) => Object.assign(new Error(errorText(code)), { code });

let signingIn = null;
export async function api(path, body) {
  for (;;) {
    let r;
    try {
      r = await fetch('/console/api/' + path, body === undefined ? {} : { method: 'POST', headers: { 'X-NGF': '1' }, body: body instanceof Blob ? body : JSON.stringify(body) });
    } catch { throw fail('offline'); }
    const j = await r.json().catch(() => ({ error: r.status === 413 ? 'too-big' : 'server' }));
    if (r.ok) return j;
    // Signed out in the middle of work: sign in on top of the page, then carry on, so nothing typed is lost.
    if (j.error === 'sign-in' && S && path !== 'logout') { signingIn ||= signInAgain().finally(() => { signingIn = null; }); await signingIn; continue; }
    throw fail(j.error);
  }
}
/** Reads everything again. What was saved is saved, even if this fails, so it never reports an error: it tries again by itself. */
export async function refresh(quiet) {
  clearTimeout(refresh.t);
  try { S = await api('state'); } catch { refresh.t = setTimeout(() => { if (S) refresh(); }, 5000); }
  if (!S || dirty || quiet === true) return; if (tab.id && !tab.view) tab = S.stories.find((s) => s.id === tab.id) || 'stories'; draw();
}
export function toast(text) { const e = $('toast'); e.textContent = text; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, 4500); }

/** Shrinks a photo in the browser before sending. This also removes hidden details such as where it was taken. */
export async function sendPhoto(file) {
  let img;
  try { img = await createImageBitmap(file); } catch { throw fail('not-photo'); }
  const k = Math.min(1, 1800 / Math.max(img.width, img.height)), w = Math.max(1, Math.round(img.width * k)), hh = Math.max(1, Math.round(img.height * k));
  const cv = h('canvas', { width: w, height: hh }), x = cv.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, hh); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, hh); img.close();
  const as = (type) => new Promise((done) => cv.toBlob(done, type, 0.82));
  let blob = await as('image/webp');
  if (blob?.type !== 'image/webp') blob = await as('image/jpeg');
  if (!blob) throw fail('not-photo');
  const { file: name } = await api('upload', blob);
  return { file: name, w, h: hh, alt: { en: '', ta: '' } };
}
export const choosePhoto = () => new Promise((done) => {
  const i = h('input', { type: 'file', accept: 'image/*', hidden: true });
  i.onchange = () => { done(i.files[0] || null); i.remove(); }; i.oncancel = () => { done(null); i.remove(); };
  document.body.append(i); i.click();
});

export function dialog(title, kids, buttons, cls = '') {
  return new Promise((done) => {
    const d = $('dlg'), end = (v) => { d.onclose = null; if (d.open) d.close(); d.className = ''; done(v); }; d.className = cls;
    d.replaceChildren(h('h2', {}, title), ...kids, h('div', { className: 'row' }, buttons.map(([label, value, cls]) => h('button', { type: 'button', className: 'btn ' + (cls || ''), onclick: () => end(value) }, label))));
    d.onclose = () => { if (!d.open) end(null); }; // the browser reports a closing late, when the next question may already be open
    if (!d.open) d.showModal();
  });
}
export const sure = (title, text, yes, cls = 'red') => dialog(title, [h('p', {}, text)], [[yes, true, cls], [t('Cancel', 'வேண்டாம்'), false]]);
export const busy = async (btn, er, work) => { er.textContent = ''; btn.disabled = true; try { await work(); } catch (e) { er.textContent = e.message; er.scrollIntoView({ block: 'nearest' }); } btn.disabled = false; };
export const errP = () => h('p', { className: 'err', role: 'alert' });
export const input = (label, props, small) => { const i = h(props.rows ? 'textarea' : 'input', { type: props.rows ? undefined : 'text', ...props }); return [h('label', {}, label, small && h('small', {}, small), i), i]; };

/* ---------- signing in ---------- */
function loginForm(after) {
  const [a, name] = input(t('Your name', 'உங்கள் பெயர்'), { autocomplete: 'username', required: true, value: S?.me.name || '' }), [b, pw] = input(t('Password', 'கடவுச்சொல்'), { type: 'password', autocomplete: 'current-password', required: true });
  const er = errP(), ok = h('button', { className: 'btn main' }, t('Sign in', 'உள்நுழைக'));
  return h('form', { onsubmit: (e) => { e.preventDefault(); busy(ok, er, async () => { await api('login', { name: name.value, password: pw.value }); await after(); }); } },
    h('div', { className: 'field' }, a), h('div', { className: 'field' }, b), er, h('div', { className: 'row' }, ok),
    h('p', { className: 'note', style: 'margin-top:16px' }, t('Forgot your password? Ask the main admin for a new link.', 'கடவுச்சொல் மறந்துவிட்டதா? முதன்மை நிர்வாகியிடம் புதிய இணைப்பைக் கேளுங்கள்.')));
}
const signInAgain = () => new Promise((done) => {
  const d = $('dlg'); if (d.open) { d.close(); d.onclose?.(); }
  d.replaceChildren(h('h2', {}, t('Please sign in again', 'மீண்டும் உள்நுழையுங்கள்')), h('p', {}, t('Your work is still here.', 'உங்கள் வேலை அப்படியே உள்ளது.')), loginForm(async () => { d.oncancel = d.onclose = null; d.close(); done(); }));
  d.onclose = () => { if (!d.open) d.showModal(); }; // pressing Esc twice closes it anyway, and everything would wait for ever
  d.oncancel = (e) => e.preventDefault(); d.showModal();
});
function showLogin() { shell(false); $('main').replaceChildren(h('div', { className: 'card login' }, h('h1', {}, t('NGF control panel', 'NGF கட்டுப்பாட்டுப் பலகம்')), h('p', { className: 'note' }, t('Sign in to change the website.', 'இணையதளத்தை மாற்ற உள்நுழையுங்கள்.')), loginForm(start))); }
async function showSetup(token) {
  shell(false); let who;
  try { who = (await api('setup-name', { token })).name; } catch (e) {
    return $('main').replaceChildren(h('div', { className: 'card login' }, h('h1', {}, t('This link does not work', 'இந்த இணைப்பு வேலை செய்யவில்லை')), h('p', {}, e.message), h('div', { className: 'row' }, h('button', { className: 'btn', onclick: () => { history.replaceState(null, '', '/console/'); start(); } }, t('Go to sign in', 'உள்நுழைவுக்குச் செல்க')))));
  }
  const [a, pw] = input(t('Choose a password', 'கடவுச்சொல்லைத் தேர்ந்தெடுங்கள்'), { type: 'password', autocomplete: 'new-password', required: true }, t('At least 10 letters or numbers', 'குறைந்தது 10 எழுத்துகள் அல்லது எண்கள்')), [b, again] = input(t('Type it again', 'மீண்டும் எழுதுங்கள்'), { type: 'password', autocomplete: 'new-password', required: true });
  const er = errP(), ok = h('button', { className: 'btn main' }, t('Save and sign in', 'சேமித்து உள்நுழைக'));
  $('main').replaceChildren(h('form', { className: 'card login', onsubmit: (e) => { e.preventDefault(); busy(ok, er, async () => {
    if (pw.value !== again.value) throw new Error(t('The two passwords are not the same.', 'இரண்டு கடவுச்சொற்களும் ஒன்றாக இல்லை.'));
    await api('setup', { token, password: pw.value }); history.replaceState(null, '', '/console/'); await start();
  }); } }, h('h1', {}, t(`Welcome, ${who}`, `வணக்கம், ${who}`)), h('p', { className: 'note' }, t(`You will sign in with the name “${who}” and this password.`, `“${who}” என்ற பெயரும் இந்தக் கடவுச்சொல்லும் கொண்டு உள்நுழைவீர்கள்.`)),
  h('input', { type: 'text', autocomplete: 'username', value: who, hidden: true }), h('div', { className: 'field' }, a), h('div', { className: 'field' }, b), er, h('div', { className: 'row' }, ok)));
}

/* ---------- page frame ---------- */
const leave = async () => !dirty || (await sure(t('Leave without saving?', 'சேமிக்காமல் வெளியேறவா?'), t('What you changed here will be lost.', 'இங்கே செய்த மாற்றங்கள் இழக்கப்படும்.'), t('Leave', 'வெளியேறு')));
export async function go(where) { if (!(await leave())) return false; dirty = false; tab = where; draw(); scrollTo(0, 0); $('main').focus({ preventScroll: true }); return true; }
/** What was typed to the assistant is only in the assistant until it is saved. */
export const dropTalk = async () => !unsaid() || (await sure(t('Leave the assistant?', 'உதவியாளரை விட்டு வெளியேறவா?'), t('What you told the assistant is not saved yet and will be lost.', 'உதவியாளரிடம் நீங்கள் எழுதியது இன்னும் சேமிக்கப்படவில்லை; இழக்கப்படும்.'), t('Leave', 'வெளியேறு')));
async function signOut() {
  if (!(await leave()) || !(await dropTalk())) return;
  for (;;) {
    try { await api('logout', {}); break; } catch (e) {
      if (e.code === 'sign-in') break; // was signed out already
      if (!(await dialog(t('You are still signed in', 'நீங்கள் இன்னும் வெளியேறவில்லை'), [h('p', {}, e.message), h('p', {}, t('On a shared computer, do not leave until signing out has worked.', 'பலர் பயன்படுத்தும் கணினி என்றால், வெளியேறும் வரை அங்கிருந்து செல்ல வேண்டாம்.'))], [[t('Try again', 'மீண்டும் முயல்க'), true, 'main'], [t('Stay signed in', 'உள்ளேயே இரு'), false]]))) return;
    }
  }
  clearTimeout(refresh.t); dirty = false; S = null; showLogin();
}
function shell(inside) {
  document.documentElement.lang = ui; document.title = t('NGF control panel', 'NGF கட்டுப்பாட்டுப் பலகம்');
  const pickLang = (l) => async () => { if (l === ui || !(await leave()) || !(await dropTalk())) return; dirty = false; ui = l; localStorage.setItem('ngf-console-lang', l); if (S) { draw(); if (!onlyApproves()) setupHelp(); } else start(); };
  const plain = inside && onlyApproves();
  $('topRight').replaceChildren(plain ? h('button', { type: 'button', className: 'link', onclick: () => go(tab === 'account' ? { view: 'approve' } : 'account') }, tab === 'account' ? t('Approve the Tamil text', 'தமிழ் உரைக்கு ஒப்புதல்') : t('My password', 'என் கடவுச்சொல்')) : h('a', { href: '/', target: '_blank', rel: 'noopener' }, t('Open the website', 'இணையதளத்தைத் திற')),
    h('div', { className: 'lang' }, h('button', { type: 'button', lang: 'en', 'aria-pressed': ui === 'en', onclick: pickLang('en') }, 'English'), h('button', { type: 'button', lang: 'ta', 'aria-pressed': ui === 'ta', onclick: pickLang('ta') }, 'தமிழ்')));
  if (inside) $('topRight').append(h('button', { type: 'button', className: 'link', onclick: signOut }, t('Sign out', 'வெளியேறு')));
  $('tabs').hidden = $('helpBtn').hidden = !inside || plain; if (!inside || plain) $('help').hidden = true;
}
function draw() {
  if (onlyApproves() && tab !== 'account') tab = { view: 'approve' };
  shell(true); if (!$('help').hidden) $('helpBtn').hidden = true;
  const tabs = onlyApproves() ? [] : [['home', t('Home', 'முகப்பு')], ['stories', t('Stories', 'கதைகள்')], ['events', t('Events', 'நிகழ்வுகள்')], ['pictures', t('Pictures', 'படங்கள்')], ['text', t('Page text', 'பக்க உரை')], ['messages', t('Messages', 'செய்திகள்')], ['volunteers', t('Volunteers', 'தன்னார்வலர்கள்')], ['participants', t('Participants', 'பங்கேற்பாளர்கள்')], ['changes', t('Undo a change', 'மாற்றத்தைத் திரும்பப் பெறு')], ['account', S.people ? t('People', 'நபர்கள்') : t('My password', 'என் கடவுச்சொல்')]];
  $('tabs').replaceChildren(...tabs.map(([k, l]) => h('button', { type: 'button', 'aria-current': tab === k || (typeof tab === 'object' && k === (tab.tab || (tab.view ? 'text' : 'stories'))) ? 'page' : null, onclick: () => go(k), id: 'tab-' + k }, l))); showCount();
  const on = $('tabs').querySelector('[aria-current]'); if (on) $('tabs').scrollLeft = on.offsetLeft - ($('tabs').clientWidth - on.offsetWidth) / 2; // on a phone the row of tabs is wider than the screen
  $('main').replaceChildren(...(tab.view === 'approve' ? approve() : tab.view === 'event' ? eventForm(tab) : tab.view ? VIEWS[tab.view](tab) : typeof tab === 'object' ? storyForm(tab) : { home, stories, events, pictures, text: VIEWS.text, messages, volunteers, participants, changes, account }[tab]()));
}

/** Shows how many messages, volunteers and participants are waiting. */
export function showCount() {
  for (const [k, name, n] of [['messages', t('Messages', 'செய்திகள்'), S.newMessages], ['volunteers', t('Volunteers', 'தன்னார்வலர்கள்'), S.newVolunteers], ['participants', t('Participants', 'பங்கேற்பாளர்கள்'), S.newParticipants]]) $('tab-' + k)?.replaceChildren(name, n ? h('span', { className: 'count', 'aria-label': t(`${n} new`, `${n} புதியவை`) }, String(n)) : '');
}

/* ---------- home ---------- */
function home() {
  const live = S.stories.filter((s) => s.live).length, tile = (a, b, f) => h('button', { type: 'button', className: 'tile', onclick: f }, h('b', {}, a), h('span', {}, b));
  return [h('h1', {}, t(`Welcome, ${S.me.name}`, `வணக்கம், ${S.me.name}`)), h('p', { className: 'note' }, t('What would you like to do?', 'என்ன செய்ய விரும்புகிறீர்கள்?')), ...fullNotes(),
    h('div', { className: 'tiles' }, ...(toApprove() ? [tile(t('Approve the Tamil text', 'தமிழ் உரைக்கு ஒப்புதல்'), t(`${toApprove()} waiting for NGF’s approval`, `NGF-இன் ஒப்புதலுக்காகக் காத்திருப்பவை: ${toApprove()}`), () => go({ view: 'approve' }))] : []), tile(t('Add a story', 'கதையைச் சேர்'), t('Write a new story with a photo', 'படத்துடன் புதிய கதையை எழுதுங்கள்'), () => go({ section: SECTIONS[0][0] })),
      tile(t('Change a story', 'கதையை மாற்று'), t(`${live} on the website, ${S.stories.length - live} not shown`, `இணையதளத்தில் ${live}, காட்டப்படாதவை ${S.stories.length - live}`), () => go('stories')),
      tile(t('Add or change an event', 'நிகழ்வைச் சேர் அல்லது மாற்று'), t('Upcoming, ongoing and past events', 'வரவிருக்கும், நடைபெறும், நிறைவடைந்த நிகழ்வுகள்'), () => go('events')),
      tile(t('Change a picture', 'படத்தை மாற்று'), t('Pictures on the home page and other pages', 'முகப்பு மற்றும் பிற பக்கங்களில் உள்ள படங்கள்'), () => go('pictures')),
      tile(t('Change words on a page', 'பக்கத்தில் உள்ள உரையை மாற்று'), t('About Us, contact details, leaders and more', 'எங்களைப் பற்றி, தொடர்பு விவரங்கள், தலைமைக் குழு மற்றும் பல'), () => go('text')),
      tile(t('Read messages', 'செய்திகளைப் படி'), S.newMessages ? t(`${S.newMessages} new from the Contact page`, `தொடர்புப் பக்கத்திலிருந்து ${S.newMessages} புதியவை`) : t('No new messages', 'புதிய செய்திகள் இல்லை'), () => go('messages')),
      tile(t('See volunteers', 'தன்னார்வலர்களைப் பார்'), S.newVolunteers ? t(`${S.newVolunteers} new to contact`, `தொடர்புகொள்ள வேண்டிய புதியவர்கள்: ${S.newVolunteers}`) : t('No new registrations', 'புதிய பதிவுகள் இல்லை'), () => go('volunteers')),
      tile(t('See who joined an event', 'நிகழ்வில் சேர்ந்தவர்களைப் பார்'), S.newParticipants ? t(`${S.newParticipants} new to contact`, `தொடர்புகொள்ள வேண்டிய புதியவர்கள்: ${S.newParticipants}`) : t('No new participants', 'புதிய பங்கேற்பாளர்கள் இல்லை'), () => go('participants')),
      tile(t('Help me step by step', 'படிப்படியாக உதவுங்கள்'), t('The assistant asks simple questions and makes the change with you', 'உதவியாளர் எளிய கேள்விகள் கேட்டு உங்களுடன் சேர்ந்து மாற்றுவார்'), () => openHelp()))];
}

/* ---------- stories ---------- */
export const byDate = () => [...S.stories].sort((a, b) => (b.date + b.updated).localeCompare(a.date + a.updated));
export const missing = (s) => (!s.title.en || (s.body.ta && !s.body.en) ? 'en' : !s.title.ta || (s.body.en && !s.body.ta) ? 'ta' : '');
export const niceDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString(ui === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
function storyItem(s) {
  const m = missing(s);
  return h('li', {}, h('button', { type: 'button', className: 'item', onclick: () => go(s) }, s.photo ? h('img', { src: photoUrl(s.photo), alt: '', loading: 'lazy' }) : h('span', { className: 'nophoto' }, t('No photo', 'படம் இல்லை')),
    h('div', {}, h('b', {}, titleOf(s.title)), h('span', { className: 'note' }, niceDate(s.date)), h('span', { className: 'tags' }, h('span', { className: 'tag ' + (s.live ? 'on' : '') }, s.live ? t('On the website', 'இணையதளத்தில் உள்ளது') : t('Not shown', 'காட்டப்படவில்லை')),
      m && h('span', { className: 'tag warn' }, m === 'ta' ? t('Tamil missing', 'தமிழ் இல்லை') : t('English missing', 'ஆங்கிலம் இல்லை'))))));
}
function stories() {
  return [h('h1', {}, t('Stories', 'கதைகள்')), h('p', { className: 'note' }, t('Choose a story to change it.', 'மாற்ற ஒரு கதையைத் தேர்ந்தெடுங்கள்.')), h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn main', onclick: () => go({ section: SECTIONS[0][0] }) }, t('Add a story', 'கதையைச் சேர்'))),
    ...SECTIONS.flatMap(([id]) => { const list = byDate().filter((s) => s.section === id); return [h('h2', {}, nameOf(SECTIONS, id)), list.length ? h('ul', { className: 'list' }, list.map(storyItem)) : h('p', { className: 'note' }, t('No stories yet.', 'இன்னும் கதைகள் இல்லை.'))]; })];
}
/** How the story will look on the website. */
export function seen(s, l) {
  const at = (w) => w[l] || w.en || w.ta;
  return h('div', { className: 'seen' }, s.photo && h('img', { src: photoUrl(s.photo), alt: '' }), h('div', {}, h('span', { className: 'note' }, niceDate(s.date)), h('h3', {}, at(s.title)), ...at(s.body).split(/\n\s*\n/).map((p) => h('p', {}, p))));
}
function storyForm(s) {
  const first = s.id ? undefined : newOnce();
  let section = s.section, pic = s.photo ? structuredClone(s.photo) : null; const touch = () => { dirty = true; };
  const secs = h('div', { className: 'opts', role: 'group', 'aria-label': t('Where it appears', 'எங்கே தோன்றும்') }), drawSecs = () => secs.replaceChildren(...SECTIONS.map(([id]) => h('button', { type: 'button', 'aria-pressed': id === section, onclick: () => { section = id; touch(); drawSecs(); } }, nameOf(SECTIONS, id)))); drawSecs();
  const f = {}; const mk = (k, label, props, v) => { const [l, i] = input(label, { value: v || '', oninput: touch, ...props }); f[k] = i; return l; };
  const both = (k, en, ta, small, props, v) => h('div', { className: 'field' }, small && h('p', { className: 'note', style: 'margin-bottom:8px' }, small), h('div', { className: 'two' }, mk(k + 'En', en, { lang: 'en', ...props }, v?.en), mk(k + 'Ta', ta, { lang: 'ta', ...props }, v?.ta)));
  const er = errP(), shot = h('div', { className: 'shot' }), alts = both('alt', t('What the photo shows, in English', 'படத்தில் என்ன உள்ளது, ஆங்கிலத்தில்'), t('What the photo shows, in Tamil', 'படத்தில் என்ன உள்ளது, தமிழில்'), t('Read aloud to visitors who cannot see the photo. You can leave this empty.', 'படத்தைப் பார்க்க முடியாதவர்களுக்கு வாசிக்கப்படும். காலியாக விடலாம்.'), { maxLength: 200 }, pic?.alt);
  const drawShot = () => { alts.hidden = !pic; shot.replaceChildren(...[pic && h('img', { src: photoUrl(pic), alt: '' }), h('button', { type: 'button', className: 'btn', onclick: async (e) => { const b = e.currentTarget, file = await choosePhoto(); if (file) await busy(b, er, async () => { b.textContent = t('Sending the photo…', 'படம் அனுப்பப்படுகிறது…'); try { pic = await sendPhoto(file); touch(); } finally { drawShot(); } }); } }, pic ? t('Choose another photo', 'வேறு படத்தைத் தேர்ந்தெடு') : t('Choose a photo', 'படத்தைத் தேர்ந்தெடு')), pic && h('button', { type: 'button', className: 'link', onclick: () => { pic = null; touch(); drawShot(); } }, t('Remove the photo', 'படத்தை நீக்கு'))].filter(Boolean)); }; drawShot();
  const value = (live) => ({ id: s.id, updated: s.updated, once: first, section, live, date: f.date.value, title: { en: f.titleEn.value, ta: f.titleTa.value }, body: { en: f.bodyEn.value, ta: f.bodyTa.value }, photo: pic && { ...pic, alt: { en: f.altEn.value, ta: f.altTa.value } } });
  const save = (live) => (e) => { const b = e.currentTarget; busy(b, er, async () => { await api('story', value(live)); dirty = false; tab = 'stories'; await refresh(); scrollTo(0, 0); toast(live ? t('Saved. It is on the website now.', 'சேமிக்கப்பட்டது. இப்போது இணையதளத்தில் உள்ளது.') : t('Saved. Visitors cannot see it.', 'சேமிக்கப்பட்டது. பார்வையாளர்களுக்குத் தெரியாது.')); }); };
  const look = async () => { const v = value(true); if (!v.title.en.trim() && !v.title.ta.trim()) { er.textContent = errorText('need-title'); return; } if (!v.date) { er.textContent = errorText('need-date'); return; } let l = ui; for (;;) { const r = await dialog(t('How it will look', 'எப்படித் தெரியும்'), [seen(v, l)], [[l === 'en' ? 'தமிழ்' : 'English', 'swap'], [t('Close', 'மூடு'), null, 'main']]); if (r !== 'swap') return; l = l === 'en' ? 'ta' : 'en'; } };
  const date = h('div', { className: 'field', style: 'max-width:260px' }, mk('date', t('Date', 'தேதி'), { type: 'date' }, s.date || day()));
  return [h('button', { type: 'button', className: 'link', onclick: () => go('stories') }, t('‹ All stories', '‹ எல்லாக் கதைகளும்')), h('h1', {}, s.id ? t('Change this story', 'இந்தக் கதையை மாற்று') : t('Add a story', 'கதையைச் சேர்')),
    h('form', { className: 'card', onsubmit: (e) => e.preventDefault() }, h('p', { className: 'lbl' }, t('Where should it appear?', 'எங்கே தோன்ற வேண்டும்?')), secs,
      h('div', { className: 'field' }, h('p', { className: 'lbl' }, t('Photo', 'படம்')), shot), alts,
      both('title', t('Title in English', 'தலைப்பு, ஆங்கிலத்தில்'), t('Title in Tamil', 'தலைப்பு, தமிழில்'), t('If one language is empty, visitors see the other one.', 'ஒரு மொழி காலியாக இருந்தால், மற்ற மொழி காட்டப்படும்.'), { maxLength: 160 }, s.title),
      both('body', t('Story in English', 'கதை, ஆங்கிலத்தில்'), t('Story in Tamil', 'கதை, தமிழில்'), t('Leave an empty line to start a new paragraph.', 'புதிய பத்திக்கு ஒரு வரியைக் காலியாக விடுங்கள்.'), { rows: 8, maxLength: 20000 }, s.body), date, er,
      h('div', { className: 'bar' }, h('button', { type: 'button', className: 'btn main', onclick: save(true) }, s.live ? t('Save changes', 'மாற்றங்களைச் சேமி') : t('Put on the website', 'இணையதளத்தில் வெளியிடு')), h('button', { type: 'button', className: 'btn', onclick: save(false) }, s.live ? t('Take off the website', 'இணையதளத்திலிருந்து எடு') : t('Save for later', 'பிறகுக்காகச் சேமி')), h('button', { type: 'button', className: 'link', onclick: look }, t('See how it looks', 'எப்படித் தெரியும் எனப் பார்')),
        s.id && h('button', { type: 'button', className: 'link', style: 'color:#a61b1b', onclick: async (e) => { const b = e.currentTarget; if (await sure(t('Delete this story?', 'இந்தக் கதையை நீக்கவா?'), t('It is removed from the website. You can bring it back under “Undo a change”.', 'இணையதளத்திலிருந்து நீக்கப்படும். “மாற்றத்தைத் திரும்பப் பெறு” பகுதியில் மீட்கலாம்.'), t('Delete', 'நீக்கு'))) busy(b, er, async () => { await api('story-delete', { id: s.id }); dirty = false; tab = 'stories'; await refresh(); toast(t('Deleted.', 'நீக்கப்பட்டது.')); }); } }, t('Delete', 'நீக்கு'))))];
}

/* ---------- pictures ---------- */
function pictures() {
  return [h('h1', {}, t('Pictures', 'படங்கள்')), h('p', { className: 'note' }, t('Wide photos look best. You see the new picture before visitors do.', 'அகலமான படங்கள் சிறப்பாக இருக்கும். பார்வையாளர்களுக்கு முன் நீங்கள் புதிய படத்தைப் பார்ப்பீர்கள்.')),
    h('div', { className: 'pics' }, PICTURES.map(([id, en, ta, wEn, wTa]) => { const er = errP(); return h('div', { className: 'pic' }, h('img', { src: slotUrl(id), alt: '', loading: 'lazy' }), h('div', {}, h('b', {}, t(en, ta)), h('p', {}, t(wEn, wTa)), er, h('div', { className: 'row' },
      h('button', { type: 'button', className: 'btn', onclick: async (e) => { const b = e.currentTarget, file = await choosePhoto(); if (file) busy(b, er, async () => { const p = await sendPhoto(file); await pictureDialog(id, p); }); } }, t('Change', 'மாற்று')),
      S.images[id] && h('button', { type: 'button', className: 'link', onclick: async (e) => { const b = e.currentTarget; if (await sure(t('Put the original picture back?', 'பழைய படத்தை மீண்டும் வைக்கவா?'), t(en, ta), t('Put it back', 'மீண்டும் வை'), 'main')) busy(b, er, async () => { await api('image', { slot: id, photo: null }); await refresh(); toast(t('The original picture is back.', 'பழைய படம் மீண்டும் வைக்கப்பட்டது.')); }); } }, t('Original picture', 'பழைய படம்'))))); }))];
}
async function pictureDialog(id, p) {
  const [a, en] = input(t('What it shows, in English', 'படத்தில் என்ன உள்ளது, ஆங்கிலத்தில்'), { maxLength: 200, lang: 'en' }), [b, ta] = input(t('What it shows, in Tamil', 'படத்தில் என்ன உள்ளது, தமிழில்'), { maxLength: 200, lang: 'ta' });
  const yes = await dialog(t('Use this picture?', 'இந்தப் படத்தைப் பயன்படுத்தவா?'), [h('p', {}, nameOf(PICTURES, id)), h('img', { src: photoUrl(p), alt: '', style: 'width:100%;max-height:260px;object-fit:cover;border-radius:8px;margin:12px 0' }), h('p', { className: 'note' }, t('Read aloud to visitors who cannot see the picture. You can leave this empty.', 'படத்தைப் பார்க்க முடியாதவர்களுக்கு வாசிக்கப்படும். காலியாக விடலாம்.')), h('div', { className: 'field' }, a), h('div', { className: 'field' }, b)], [[t('Put on the website', 'இணையதளத்தில் வெளியிடு'), true, 'main'], [t('Cancel', 'வேண்டாம்'), false]]);
  if (!yes) return;
  await api('image', { slot: id, photo: { ...p, alt: { en: en.value, ta: ta.value } } }); await refresh(); toast(t('The new picture is on the website.', 'புதிய படம் இணையதளத்தில் உள்ளது.'));
}

/* ---------- undo ---------- */
export function told(x) {
  const n = typeof x.title === 'string' ? nameOf(PICTURES, x.title) : titleOf(x.title);
  return { 'story-add': () => t(`Added the story “${n}”`, `“${n}” கதை சேர்க்கப்பட்டது`), 'story-edit': () => t(`Changed the story “${n}”`, `“${n}” கதை மாற்றப்பட்டது`), 'story-delete': () => t(`Deleted the story “${n}”`, `“${n}” கதை நீக்கப்பட்டது`), 'event-add': () => t(`Added the event “${n}”`, `“${n}” நிகழ்வு சேர்க்கப்பட்டது`), 'event-edit': () => t(`Changed the event “${n}”`, `“${n}” நிகழ்வு மாற்றப்பட்டது`), 'event-delete': () => t(`Deleted the event “${n}”`, `“${n}” நிகழ்வு நீக்கப்பட்டது`), counters: () => t('Changed the numbers on the home page', 'முகப்புப் பக்க எண்கள் மாற்றப்பட்டன'), image: () => t(`Changed the picture “${n}”`, `“${n}” படம் மாற்றப்பட்டது`), 'image-reset': () => t(`Put back the original picture “${n}”`, `“${n}” பழைய படம் மீண்டும் வைக்கப்பட்டது`), text: () => t(`Changed the words in “${n}”`, `“${n}” உரை மாற்றப்பட்டது`), info: () => t('Changed the contact details and links', 'தொடர்பு விவரங்களும் இணைப்புகளும் மாற்றப்பட்டன'), leaders: () => t(`Changed the leaders: ${n}`, `தலைமைக் குழு மாற்றப்பட்டது: ${n}`), undo: () => t('Went back to an earlier version', 'முந்தைய நிலைக்குத் திரும்பியது') }[x.what]();
}
export const when = (at) => new Date(at * 1000).toLocaleString(ui === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
function changes() {
  const newest = S.newest, u = S.undone; // as on the screen
  const undo = (id, er, done) => (e) => busy(e.currentTarget, er, async () => { try { await api('undo', { id, newest }); } catch (x) { if (x.code !== 'newer') throw x; await refresh(); return toast(x.message); } await refresh(); toast(done); });
  const back = u && h('div', { className: 'card' }, h('p', {}, h('b', {}, t('Undone: ', 'திரும்பப் பெறப்பட்டது: ')), told(u.title)), h('p', { className: 'note' }, `${u.who}, ${when(u.at)}`), (() => { const er = errP(); return [er, h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn', onclick: undo(u.id, er, t('Done. The change is back.', 'முடிந்தது. மாற்றம் மீண்டும் வந்துவிட்டது.')) }, t('Bring it back', 'மீண்டும் கொண்டு வா')))]; })());
  return [h('h1', {}, t('Undo a change', 'மாற்றத்தைத் திரும்பப் பெறு')), h('p', { className: 'note' }, t('The newest change is first. Press “Undo” again to go back one more step. “Go back” also undoes every change above it.', 'புதிய மாற்றம் முதலில் உள்ளது. இன்னும் ஒரு படி பின்செல்ல “திரும்பப் பெறு” என்பதை மீண்டும் அழுத்துங்கள். “பின்செல்” அதற்கு மேலே உள்ள மாற்றங்களையும் திரும்பப் பெறும்.')), back,
    S.history.length ? h('ul', { className: 'list', style: 'margin-top:20px' }, S.history.map((x, i) => { const er = errP(), go_ = undo(x.id, er, t('Done. The website is as it was before.', 'முடிந்தது. இணையதளம் முன்பு இருந்தபடி உள்ளது.')); return h('li', { className: 'item' }, h('div', {}, h('b', {}, told(x)), h('span', { className: 'note' }, `${x.who}, ${when(x.at)}`), er), h('button', { type: 'button', className: 'btn', onclick: async (e) => { const b = e.currentTarget; if (await sure(i ? t('Go back to before this change?', 'இந்த மாற்றத்திற்கு முன் திரும்பவா?') : t('Undo this change?', 'இந்த மாற்றத்தைத் திரும்பப் பெறவா?'), i ? t(`This also undoes the ${i} newer ${i > 1 ? 'changes' : 'change'}.`, `இதற்குப் பிந்தைய ${i} மாற்றங்களும் திரும்பப் பெறப்படும்.`) : told(x), i ? t('Go back', 'பின்செல்') : t('Undo', 'திரும்பப் பெறு'), 'main')) go_({ currentTarget: b }); } }, i ? t('Go back', 'பின்செல்') : t('Undo', 'திரும்பப் பெறு'))); })) : h('p', { className: 'card' }, t('No changes to undo.', 'திரும்பப் பெற மாற்றங்கள் இல்லை.'))].filter(Boolean);
}

/* ---------- people and password ---------- */
async function showLink(name, role) {
  const { link } = await api('invite', { name, role }); await refresh();
  const box = h('input', { type: 'text', readOnly: true, value: link, onfocus: () => box.select() });
  if (await dialog(t(`Link for ${name}`, `${name} அவர்களுக்கான இணைப்பு`), [h('p', {}, t('Send this link to them privately. They choose their own password with it. It works once, for 7 days.', 'இந்த இணைப்பை அவருக்குத் தனியாக அனுப்புங்கள். அதில் அவரே கடவுச்சொல்லைத் தேர்ந்தெடுப்பார். ஒரு முறை மட்டும், 7 நாட்களுக்குள் வேலை செய்யும்.')), h('div', { className: 'field' }, box)], [[t('Copy the link', 'இணைப்பை நகலெடு'), true, 'main'], [t('Close', 'மூடு'), false]])) { try { await navigator.clipboard.writeText(link); toast(t('Copied.', 'நகலெடுக்கப்பட்டது.')); } catch { box.select(); } }
}
function account() {
  const out = [h('h1', {}, S.people ? t('People', 'நபர்கள்') : t('My password', 'என் கடவுச்சொல்'))];
  if (S.people) {
    const [a, name] = input(t('Name', 'பெயர்'), { required: true, maxLength: 40 }), er = errP(), ok = h('button', { className: 'btn main' }, t('Make a link', 'இணைப்பை உருவாக்கு'));
    let role = 'editor'; const ro = h('div', { className: 'opts' }), dr = () => ro.replaceChildren(...[['editor', t('Can change the website, read messages, and see volunteers and participants', 'இணையதளத்தை மாற்றலாம், செய்திகளையும் தன்னார்வலர்களையும் பங்கேற்பாளர்களையும் பார்க்கலாம்')], ['owner', t('Main admin: can also add people', 'முதன்மை நிர்வாகி: நபர்களையும் சேர்க்கலாம்')], ['approver', t('Can only approve the Tamil text. Sees nothing else', 'தமிழ் உரைக்கு ஒப்புதல் மட்டும் அளிக்கலாம். வேறு எதையும் பார்க்க முடியாது')]].map(([v, l]) => h('button', { type: 'button', 'aria-pressed': role === v, onclick: () => { role = v; dr(); } }, l))); dr();
    out.push(h('ul', { className: 'list', style: 'margin-top:18px' }, S.people.map((p) => { const e2 = errP(), me = p.name === S.me.name; return h('li', { className: 'item' }, h('div', {}, h('b', {}, p.name + (me ? t(' (you)', ' (நீங்கள்)') : '')), h('span', { className: 'note' }, (p.role === 'owner' ? t('Main admin', 'முதன்மை நிர்வாகி') : p.role === 'approver' ? t('Approver', 'ஒப்புதல் அளிப்பவர்') : t('Editor', 'திருத்துபவர்')) + (p.approved ? t(`, approved ${p.approved} texts`, `, ஒப்புதல் அளித்த உரைகள்: ${p.approved}`) : '') + (p.ready ? '' : t(', has not set a password yet', ', இன்னும் கடவுச்சொல் அமைக்கவில்லை'))), e2), !me && h('button', { type: 'button', className: 'link', onclick: (e) => busy(e.currentTarget, e2, () => showLink(p.name, p.role)) }, t('New link', 'புதிய இணைப்பு')), !me && h('button', { type: 'button', className: 'link', style: 'color:#a61b1b', onclick: async (e) => { const b = e.currentTarget; if (await sure(t(`Remove ${p.name}?`, `${p.name} அவர்களை நீக்கவா?`), t('They are signed out and cannot come back in. Their stories stay.', 'அவர் வெளியேற்றப்படுவார்; மீண்டும் நுழைய முடியாது. அவரது கதைகள் இருக்கும்.'), t('Remove', 'நீக்கு'))) busy(b, e2, async () => { await api('person-remove', { name: p.name }); await refresh(); }); } }, t('Remove', 'நீக்கு'))); })),
      h('form', { className: 'card', onsubmit: (e) => { e.preventDefault(); busy(ok, er, async () => { const n = name.value.trim(); if (S.people.some((p) => p.name.toLowerCase() === n.toLowerCase())) throw new Error(t('This person is already in the list. Use “New link”.', 'இவர் ஏற்கெனவே பட்டியலில் உள்ளார். “புதிய இணைப்பு” பயன்படுத்துங்கள்.')); await showLink(n, role); }); } }, h('h2', { style: 'margin-top:0' }, t('Add a person', 'நபரைச் சேர்')), a, h('div', { className: 'field' }, ro), er, h('div', { className: 'row' }, ok)));
  }
  if (S.people) out.push(alertsCard());
  const [a, old] = input(t('Current password', 'தற்போதைய கடவுச்சொல்'), { type: 'password', autocomplete: 'current-password', required: true }), [b, pw] = input(t('New password', 'புதிய கடவுச்சொல்'), { type: 'password', autocomplete: 'new-password', required: true }, t('At least 10 letters or numbers', 'குறைந்தது 10 எழுத்துகள் அல்லது எண்கள்')), er = errP(), ok = h('button', { className: 'btn main' }, t('Change my password', 'கடவுச்சொல்லை மாற்று'));
  out.push(h('form', { className: 'card', onsubmit: (e) => { e.preventDefault(); busy(ok, er, async () => { await api('password', { old: old.value, password: pw.value }); old.value = pw.value = ''; toast(t('Your password is changed.', 'கடவுச்சொல் மாற்றப்பட்டது.')); }); } }, S.people && h('h2', { style: 'margin-top:0' }, t('My password', 'என் கடவுச்சொல்')), a, h('div', { className: 'field' }, b), er, h('div', { className: 'row' }, ok)));
  return out;
}

async function start() {
  const token = /^#setup=([\w-]+)$/.exec(location.hash)?.[1];
  if (token) return showSetup(token);
  try { S = await api('state'); } catch (e) { S = null; showLogin(); if (e.code !== 'sign-in') toast(e.message); return; }
  if (!hasWords()) await loadWords();
  tab = location.hash === '#tamil' ? { view: 'approve' } : 'home'; dirty = false; draw(); if (!onlyApproves()) setupHelp();
}
addEventListener('beforeunload', (e) => { if (dirty || unsaid()) e.preventDefault(); });
addEventListener('hashchange', () => { if (location.hash.startsWith('#setup=')) start(); else if (location.hash === '#tamil' && S) go({ view: 'approve' }); });
$('helpBtn').onclick = () => openHelp();
start();
