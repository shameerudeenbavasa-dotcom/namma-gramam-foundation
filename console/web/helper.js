// The assistant: asks one simple question at a time and makes the change with the admin.
// It follows fixed steps (it is not an AI), so it never invents text or publishes without a clear "yes".
import { api, byDate, choosePhoto, day, h, lang, missing, nameOf, photoUrl, PICTURES, refresh, S, SECTIONS, seen, sendPhoto, slotUrl, t, titleOf, told, when } from './app.js';

const $ = (id) => document.getElementById(id);
let run = 0, chat, ask;
const STOP = Symbol('stopped');

export function setupHelp() {
  $('helpBtn').textContent = t('Need help?', 'உதவி வேண்டுமா?');
  if (!$('help').hidden) openHelp();
}
function close() { run++; $('help').hidden = true; $('helpBtn').hidden = false; $('helpBtn').focus(); }
export function openHelp() {
  chat = h('div', { id: 'chat', role: 'log', 'aria-live': 'polite' }); ask = h('form', { id: 'ask', hidden: true });
  $('help').setAttribute('aria-label', t('Assistant', 'உதவியாளர்'));
  $('help').replaceChildren(h('header', {}, h('b', {}, t('Assistant', 'உதவியாளர்')), h('button', { type: 'button', onclick: menu }, t('Start again', 'மீண்டும் தொடங்கு')), h('button', { type: 'button', onclick: close }, t('Close', 'மூடு'))), chat, ask);
  $('help').hidden = false; $('helpBtn').hidden = true; menu();
}

/* ---------- talking ---------- */
const down = () => { chat.scrollTop = chat.scrollHeight; };
const add = (e) => { chat.append(e); down(); e.querySelectorAll?.('img').forEach((i) => { i.onload = down; }); return e; };
const say = (text) => add(h('p', { className: 'say' }, text));
const mine = (...kids) => add(h('div', { className: 'me' }, ...kids));
function waiting(show) { const me = run; ask.hidden = true; ask.className = ''; return new Promise((done, stop) => show((v) => (me === run ? done(v) : stop(STOP)))); }
/** Buttons: [label, value, picture]. */
const choose = (options) => waiting((done) => {
  const box = add(h('div', { className: 'picks' }, options.map(([label, value, img], i) => h('button', { type: 'button', className: img === true ? 'main' : '', onclick: () => { box.remove(); mine(label); done(value); } }, typeof img === 'string' && h('img', { src: img, alt: '' }), label)))); down();
});
/** A box to type in. skip shows a second button that answers with ''. */
const type = ({ long, skip, limit = 160, l, options } = {}) => waiting((done) => {
  const i = h('textarea', { rows: 1, maxLength: limit, lang: l || lang(), 'aria-label': t('Your answer', 'உங்கள் பதில்'), placeholder: t('Type here', 'இங்கே எழுதுங்கள்') }); let box;
  const end = (v, shown) => { box?.remove(); ask.hidden = true; mine(shown); done(v); };
  if (options || skip) box = add(h('div', { className: 'picks' }, (options || []).map(([label, value]) => h('button', { type: 'button', onclick: () => end(value, label) }, label)), skip && h('button', { type: 'button', onclick: () => end('', skip) }, skip)));
  ask.className = long ? 'long' : ''; ask.replaceChildren(i, h('button', { className: 'btn main' }, t('Send', 'அனுப்பு'))); ask.hidden = false;
  ask.onsubmit = (e) => { e.preventDefault(); const v = i.value.trim(); if (v) end(options ? { typed: v } : v, v); };
  i.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !long && !e.isComposing) { e.preventDefault(); ask.requestSubmit(); } };
  i.focus({ preventScroll: true }); down();
});
async function photo(skip) {
  for (;;) {
    const a = await choose([[t('Choose a photo', 'படத்தைத் தேர்ந்தெடு'), 'pick', true], ...(skip ? [[skip, null]] : [])]);
    if (!a) return null;
    const me = run, file = await choosePhoto(); if (me !== run) throw STOP;
    if (!file) { say(t('No photo was chosen.', 'படம் எதுவும் தேர்ந்தெடுக்கப்படவில்லை.')); continue; }
    const wait = say(t('Sending the photo…', 'படம் அனுப்பப்படுகிறது…'));
    try { const p = await sendPhoto(file); if (me !== run) throw STOP; wait.remove(); mine(h('img', { src: photoUrl(p), alt: '' })); return p; } catch (e) { if (e === STOP) throw e; wait.textContent = e.message; }
  }
}
/** Saves, or explains what went wrong and offers to try again. */
async function save(path, body) {
  for (;;) {
    const me = run;
    try { const r = await api(path, body); await refresh(); if (me !== run) throw STOP; return r; } catch (e) {
      if (e === STOP) throw e; say(e.message);
      if (!(await choose([[t('Try again', 'மீண்டும் முயல்க'), true, true], [t('Stop', 'நிறுத்து'), false]]))) return null;
    }
  }
}

/* ---------- what it can do ---------- */
const JOBS = () => [[t('Add a new story', 'புதிய கதையைச் சேர்'), addStory], [t('Change a story', 'கதையை மாற்று'), editStory], [t('Change a picture on the website', 'இணையதளப் படத்தை மாற்று'), changePicture], [t('Undo the last change', 'கடைசி மாற்றத்தைத் திரும்பப் பெறு'), undo]];
const has = (s, ...w) => w.some((x) => s.includes(x));
/** Works out what a typed request is about. */
function understand(text) {
  const s = text.toLowerCase();
  if (has(s, 'password', 'login', 'sign in', 'கடவுச்சொல்', 'உள்நுழை')) return () => tell(t('Open the last tab at the top of this page to change your password. If you forgot it, the main admin can make a new link for you.', 'கடவுச்சொல்லை மாற்ற, மேலே உள்ள கடைசிப் பகுதியைத் திறங்கள். மறந்துவிட்டால், முதன்மை நிர்வாகி புதிய இணைப்பை உருவாக்கித் தருவார்.'));
  if (has(s, 'undo', 'mistake', 'wrong', 'go back', 'restore', 'bring back', 'திரும்ப', 'தவறு', 'மீட்')) return undo;
  const story = has(s, 'story', 'stories', 'article', 'news', 'கதை', 'செய்தி', 'கட்டுரை'), pic = has(s, 'picture', 'photo', 'image', 'banner', 'background', 'படம்', 'படத்', 'புகைப்பட');
  if (has(s, 'add', 'new', 'write', 'create', 'publish', 'post', 'சேர்', 'புதிய', 'எழுத', 'வெளியிட') && (story || !pic)) return addStory;
  if (story || has(s, 'delete', 'remove', 'hide', 'translate', 'நீக்', 'மறை', 'மொழிபெயர்')) return editStory;
  if (pic) return changePicture;
  const found = S.stories.find((x) => [x.title.en, x.title.ta].some((n) => n && s.length > 3 && n.toLowerCase().includes(s)));
  return found ? () => editStory(found) : null;
}
const tell = async (text) => { say(text); };
async function menu() {
  const me = ++run; chat.replaceChildren(); say(t(`Hello ${S.me.name}. What would you like to do? Choose one, or type it in your own words.`, `வணக்கம் ${S.me.name}. என்ன செய்ய விரும்புகிறீர்கள்? ஒன்றைத் தேர்ந்தெடுங்கள் அல்லது உங்கள் சொற்களில் எழுதுங்கள்.`));
  try {
    for (;;) {
      const a = await type({ options: JOBS(), limit: 300 }); const job = typeof a === 'function' ? a : understand(a.typed);
      if (job) await job(); else say(t('Sorry, I did not understand that. I can help with stories and pictures. For other changes to the website, ask the website team.', 'மன்னிக்கவும், புரியவில்லை. கதைகளுக்கும் படங்களுக்கும் நான் உதவ முடியும். மற்ற மாற்றங்களுக்கு இணையதளக் குழுவைக் கேளுங்கள்.'));
      say(t('What next?', 'அடுத்து என்ன?'));
    }
  } catch (e) { if (e !== STOP && me === run) { console.error(e); say(t('Something went wrong. Choose “Start again”.', 'ஏதோ தவறு நேர்ந்தது. “மீண்டும் தொடங்கு” என்பதைத் தேர்ந்தெடுங்கள்.')); } }
}

const show = (s) => { for (const l of s.title.en && s.title.ta ? ['en', 'ta'] : [lang()]) add(seen(s, l)); };
async function addStory() {
  const s = { title: {}, body: {}, date: day() }, later = t('Skip, add it later', 'இப்போது வேண்டாம், பிறகு சேர்க்கிறேன்');
  say(t('Good. Where should the story appear?', 'சரி. கதை எங்கே தோன்ற வேண்டும்?')); s.section = await choose(SECTIONS.map((x) => [t(x[1], x[2]), x[0]]));
  for (;;) {
    say(t('What is the title in English?', 'ஆங்கிலத்தில் தலைப்பு என்ன?')); s.title.en = await type({ skip: later, l: 'en' });
    say(t('And the title in Tamil?', 'தமிழில் தலைப்பு என்ன?')); s.title.ta = await type({ skip: later, l: 'ta' });
    if (s.title.en || s.title.ta) break; say(t('The story needs a title in at least one language.', 'குறைந்தது ஒரு மொழியிலாவது தலைப்பு வேண்டும்.'));
  }
  say(t('Now write or paste the story in English. Leave an empty line between paragraphs.', 'இப்போது கதையை ஆங்கிலத்தில் எழுதுங்கள் அல்லது ஒட்டுங்கள். பத்திகளுக்கு இடையே ஒரு வரியைக் காலியாக விடுங்கள்.')); s.body.en = await type({ long: true, skip: later, limit: 20000, l: 'en' });
  say(t('Now the story in Tamil.', 'இப்போது கதை தமிழில்.')); s.body.ta = await type({ long: true, skip: later, limit: 20000, l: 'ta' });
  say(t('Choose a photo for the story.', 'கதைக்கு ஒரு படத்தைத் தேர்ந்தெடுங்கள்.')); s.photo = await photo(t('No photo', 'படம் வேண்டாம்'));
  say(t('This is how it will look:', 'இப்படித் தெரியும்:')); show(s);
  if (missing(s)) say(missing(s) === 'ta' ? t('Some Tamil is missing, so Tamil visitors will see the English there.', 'தமிழ் உரை முழுமையாக இல்லை; அங்கே ஆங்கிலம் காட்டப்படும்.') : t('Some English is missing, so English visitors will see the Tamil there.', 'ஆங்கில உரை முழுமையாக இல்லை; அங்கே தமிழ் காட்டப்படும்.'));
  say(t('Shall I put it on the website?', 'இணையதளத்தில் வெளியிடவா?'));
  const a = await choose([[t('Yes, put it on the website', 'ஆம், வெளியிடு'), 'live', true], [t('Save it, but do not show it yet', 'சேமி, ஆனால் இப்போது காட்ட வேண்டாம்'), 'later'], [t('No, throw it away', 'வேண்டாம், விட்டுவிடு'), 'no']]);
  if (a === 'no') return say(t('Nothing was saved.', 'எதுவும் சேமிக்கப்படவில்லை.'));
  if (await save('story', { ...s, live: a === 'live' })) say(a === 'live' ? t('Done. The story is on the website now.', 'முடிந்தது. கதை இப்போது இணையதளத்தில் உள்ளது.') : t('Saved. You will find it under Stories.', 'சேமிக்கப்பட்டது. கதைகள் பகுதியில் காணலாம்.'));
}
async function editStory(found) {
  if (!S.stories.length) return say(t('There are no stories yet. Choose “Add a new story” to write the first one.', 'இன்னும் கதைகள் இல்லை. முதல் கதையை எழுத “புதிய கதையைச் சேர்” என்பதைத் தேர்ந்தெடுங்கள்.'));
  let s = found?.id ? found : null;
  if (!s) { say(t('Which story?', 'எந்தக் கதை?')); s = await choose(byDate().slice(0, 30).map((x) => [titleOf(x.title), x, x.photo ? photoUrl(x.photo) : undefined])); }
  say(t(`What should change in “${titleOf(s.title)}”?`, `“${titleOf(s.title)}” கதையில் எதை மாற்ற வேண்டும்?`));
  const what = await choose([[t('The photo', 'படம்'), 'photo'], [t('The English title', 'ஆங்கிலத் தலைப்பு'), ['title', 'en']], [t('The Tamil title', 'தமிழ்த் தலைப்பு'), ['title', 'ta']], [t('The English story', 'ஆங்கிலக் கதை'), ['body', 'en']], [t('The Tamil story', 'தமிழ்க் கதை'), ['body', 'ta']], s.live ? [t('Take it off the website', 'இணையதளத்திலிருந்து எடு'), 'hide'] : [t('Put it on the website', 'இணையதளத்தில் வெளியிடு'), 'show'], [t('Delete it', 'நீக்கு'), 'delete']]);
  const n = structuredClone(s);
  if (what === 'delete') {
    say(t('Delete this story? You can bring it back later with “Undo”.', 'இந்தக் கதையை நீக்கவா? பின்னர் மீட்க முடியும்.'));
    if (!(await choose([[t('Yes, delete it', 'ஆம், நீக்கு'), true], [t('No, keep it', 'வேண்டாம், இருக்கட்டும்'), false]]))) return say(t('The story is still there.', 'கதை அப்படியே உள்ளது.'));
    if (await save('story-delete', { id: s.id })) say(t('Deleted.', 'நீக்கப்பட்டது.')); return;
  }
  if (what === 'photo') { say(t('Choose the new photo.', 'புதிய படத்தைத் தேர்ந்தெடுங்கள்.')); n.photo = await photo(s.photo ? t('Remove the photo', 'படத்தை நீக்கு') : t('Leave it without a photo', 'படம் வேண்டாம்')); }
  else if (what === 'hide' || what === 'show') n.live = what === 'show';
  else {
    const [k, l] = what; say(s[k][l] ? t('This is what it says now. Type or paste the new words.', 'இப்போது இப்படி உள்ளது. புதிய உரையை எழுதுங்கள் அல்லது ஒட்டுங்கள்.') : t('It is empty now. Type or paste the words.', 'இப்போது காலியாக உள்ளது. உரையை எழுதுங்கள் அல்லது ஒட்டுங்கள்.'));
    const p = type({ long: k === 'body', limit: k === 'body' ? 20000 : 160, l }); ask.querySelector('textarea').value = s[k][l]; n[k][l] = await p;
  }
  say(t('This is how it will look:', 'இப்படித் தெரியும்:')); show(n); say(n.live ? t('Save this on the website?', 'இதை இணையதளத்தில் சேமிக்கவா?') : t('Save this? Visitors will not see it.', 'இதைச் சேமிக்கவா? பார்வையாளர்களுக்குத் தெரியாது.'));
  if (!(await choose([[t('Yes, save it', 'ஆம், சேமி'), true, true], [t('No, leave it as it was', 'வேண்டாம், முன்பு போலவே இருக்கட்டும்'), false]]))) return say(t('Nothing was changed.', 'எதுவும் மாற்றப்படவில்லை.'));
  if (await save('story', n)) say(t('Done. It is saved.', 'முடிந்தது. சேமிக்கப்பட்டது.'));
}
async function changePicture() {
  say(t('Which picture?', 'எந்தப் படம்?')); const id = await choose(PICTURES.map((p) => [t(p[1], p[2]), p[0], slotUrl(p[0])]));
  say(t('This is the picture now. Choose the new one. A wide photo looks best.', 'இதுதான் இப்போதைய படம். புதிய படத்தைத் தேர்ந்தெடுங்கள். அகலமான படம் சிறப்பாக இருக்கும்.')); add(h('img', { className: 'big', src: slotUrl(id), alt: '' }));
  const p = await photo(t('Keep the picture as it is', 'இருக்கும் படமே போதும்')); if (!p) return say(t('Nothing was changed.', 'எதுவும் மாற்றப்படவில்லை.'));
  const later = t('Skip', 'தவிர்');
  say(t('In a few English words, what does it show? This is read aloud to visitors who cannot see it.', 'படத்தில் என்ன உள்ளது என்று சில ஆங்கிலச் சொற்களில் எழுதுங்கள். பார்க்க முடியாதவர்களுக்கு இது வாசிக்கப்படும்.')); p.alt.en = await type({ skip: later, limit: 200, l: 'en' });
  say(t('And in Tamil?', 'தமிழில்?')); p.alt.ta = await type({ skip: later, limit: 200, l: 'ta' });
  say(t(`Put this picture on the website as “${nameOf(PICTURES, id)}”?`, `“${nameOf(PICTURES, id)}” ஆக இந்தப் படத்தை இணையதளத்தில் வைக்கவா?`));
  if (!(await choose([[t('Yes, put it on the website', 'ஆம், வெளியிடு'), true, true], [t('No, keep the old one', 'வேண்டாம், பழையதே இருக்கட்டும்'), false]]))) return say(t('Nothing was changed.', 'எதுவும் மாற்றப்படவில்லை.'));
  if (await save('image', { slot: id, photo: p })) say(t('Done. The new picture is on the website.', 'முடிந்தது. புதிய படம் இணையதளத்தில் உள்ளது.'));
}
async function undo() {
  const x = S.history[0]; if (!x) return say(t('There is nothing to undo.', 'திரும்பப் பெற எதுவும் இல்லை.'));
  say(t(`The last change was:\n${told(x)}\n${x.who}, ${when(x.at)}\n\nUndo it?`, `கடைசி மாற்றம்:\n${told(x)}\n${x.who}, ${when(x.at)}\n\nதிரும்பப் பெறவா?`));
  if (!(await choose([[t('Yes, undo it', 'ஆம், திரும்பப் பெறு'), true, true], [t('No, keep it', 'வேண்டாம், இருக்கட்டும்'), false]]))) return say(t('Nothing was changed.', 'எதுவும் மாற்றப்படவில்லை.'));
  if (await save('undo', { id: x.id })) say(t('Done. The website is as it was before.', 'முடிந்தது. இணையதளம் முன்பு இருந்தபடி உள்ளது.'));
}
