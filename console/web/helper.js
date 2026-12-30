// The assistant: asks one simple question at a time and makes the change with the admin.
// It follows fixed steps (it is not an AI), so it never invents text or publishes without a clear "yes".
import { api, byDate, dropTalk, newOnce, choosePhoto, day, go, h, lang, missing, nameOf, photoUrl, PICTURES, refresh, S, SECTIONS, seen, sendPhoto, slotUrl, t, titleOf, told, when } from './app.js';
import { asLink, change, fieldsOf, find, hasWords, INFO_TITLE, infoNow, lookFor, now, PAGES, partName, preview, saveWords, SOCIAL, toText, uneven, wasNow, withChanges } from './text.js';

const $ = (id) => document.getElementById(id);
let run = 0, chat, ask, unsaved = false, given = '';
/** Something was typed or sent to the assistant that is not saved yet. */
export const unsaid = () => !$('help').hidden && (unsaved || (!ask.hidden && !!ask.querySelector('textarea') && ask.querySelector('textarea').value.trim() !== given.trim()));
const STOP = Symbol('stopped');

export function setupHelp() {
  $('helpBtn').textContent = t('Need help?', 'உதவி வேண்டுமா?');
  if (!$('help').hidden) openHelp();
}
function close() { run++; unsaved = false; $('help').hidden = true; $('helpBtn').hidden = false; $('helpBtn').focus(); }
export function openHelp() {
  chat = h('div', { id: 'chat', role: 'log', 'aria-live': 'polite' }); ask = h('form', { id: 'ask', hidden: true });
  $('help').setAttribute('aria-label', t('Assistant', 'உதவியாளர்'));
  $('help').replaceChildren(h('header', {}, h('b', {}, t('Assistant', 'உதவியாளர்')), h('button', { type: 'button', onclick: async () => { if (await dropTalk()) menu(); } }, t('Start again', 'மீண்டும் தொடங்கு')), h('button', { type: 'button', onclick: async () => { if (await dropTalk()) close(); } }, t('Close', 'மூடு'))), chat, ask);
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
  const end = (v, shown) => { box?.remove(); ask.hidden = true; mine(shown); if (v && !options) unsaved = true; done(v); };
  if (options || skip) box = add(h('div', { className: 'picks' }, (options || []).map(([label, value]) => h('button', { type: 'button', onclick: () => end(value, label) }, label)), skip && h('button', { type: 'button', onclick: () => end('', skip) }, skip)));
  given = ''; ask.className = long ? 'long' : ''; ask.replaceChildren(i, h('button', { className: 'btn main' }, t('Send', 'அனுப்பு'))); ask.hidden = false;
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
    try { const p = await sendPhoto(file); if (me !== run) throw STOP; wait.remove(); mine(h('img', { src: photoUrl(p), alt: '' })); unsaved = true; return p; } catch (e) { if (e === STOP) throw e; wait.textContent = e.message; }
  }
}
/** Saves, or explains what went wrong and offers to try again. */
async function save(path, body) {
  for (;;) {
    const me = run;
    try { const r = await api(path, body); await refresh(); if (me !== run) throw STOP; return r; } catch (e) {
      if (e === STOP) throw e; say(e.message);
      if (e.code === 'newer') { await refresh(); return null; }
      if (!(await choose([[t('Try again', 'மீண்டும் முயல்க'), true, true], [t('Stop', 'நிறுத்து'), false]]))) return null;
    }
  }
}

/* ---------- what it can do ---------- */
const JOBS = () => [[t('Add a new story', 'புதிய கதையைச் சேர்'), addStory], [t('Change a story', 'கதையை மாற்று'), editStory], [t('Change a picture on the website', 'இணையதளப் படத்தை மாற்று'), changePicture], [t('Change words on a page', 'பக்கத்தில் உள்ள உரையை மாற்று'), changeWords], [t('Change contact details or links', 'தொடர்பு விவரங்களை அல்லது இணைப்புகளை மாற்று'), changeInfo], [t('Read messages from visitors', 'பார்வையாளர்களின் செய்திகளைப் படி'), readMessages], [t('See who wants to volunteer', 'தன்னார்வலர்களைப் பார்'), seeVolunteers], [t('Add or change an event', 'நிகழ்வைச் சேர் அல்லது மாற்று'), openEvents], [t('See who joined an event', 'நிகழ்வில் சேர்ந்தவர்களைப் பார்'), seeParticipants], [t('Undo the last change', 'கடைசி மாற்றத்தைத் திரும்பப் பெறு'), undo]];
const has = (s, ...w) => w.some((x) => s.includes(x));
/** Works out what a typed request is about. */
function understand(text) {
  const s = text.toLowerCase();
  if (has(s, 'password', 'login', 'sign in', 'கடவுச்சொல்', 'உள்நுழை')) return () => tell(t('Open the last tab at the top of this page to change your password. If you forgot it, the main admin can make a new link for you.', 'கடவுச்சொல்லை மாற்ற, மேலே உள்ள கடைசிப் பகுதியைத் திறங்கள். மறந்துவிட்டால், முதன்மை நிர்வாகி புதிய இணைப்பை உருவாக்கித் தருவார்.'));
  if (has(s, 'undo', 'mistake', 'wrong', 'go back', 'restore', 'bring back', 'திரும்ப', 'தவறு', 'மீட்')) return undo;
  if (has(s, 'participant', 'joined', 'பங்கேற்பாள', 'சேர்ந்தவர்')) return seeParticipants;
  if (has(s, 'event', 'நிகழ்வு')) return openEvents;
  if (has(s, 'message', 'enquir', 'inbox', 'who wrote', 'செய்திகளை', 'விசாரணை')) return readMessages;
  if (has(s, 'volunteer', 'registration', 'registered', 'தன்னார்வ') && !has(s, 'word', 'text', 'change', 'picture', 'photo', 'story', 'உரை', 'மாற்ற', 'படம்', 'கதை')) return seeVolunteers;
  if (has(s, 'email', 'address', 'phone', 'contact', 'facebook', 'instagram', 'youtube', 'whatsapp', 'linkedin', 'social', 'மின்னஞ்சல்', 'முகவரி', 'தொடர்பு', 'சமூக ஊடக')) return changeInfo;
  if (has(s, 'hide', 'show', 'switch', 'turn o', 'section', 'மறை', 'காட்டு', 'பகுதி') && has(s, 'leader', 'partner', 'section', 'தலைமை', 'கூட்டாள', 'பகுதி')) return () => { say(t('I opened the list of sections you can show or hide.', 'காட்டவோ மறைக்கவோ கூடிய பகுதிகளின் பட்டியலைத் திறந்துள்ளேன்.')); return go({ view: 'sections' }); };
  if (has(s, 'leader', 'director', 'founder', 'team', 'தலைமை', 'இயக்குந')) return () => { say(t('I opened the list of leaders for you. Choose “Change” next to a name.', 'தலைமைக் குழுப் பட்டியலைத் திறந்துள்ளேன். பெயருக்கு அருகே “மாற்று” என்பதைத் தேர்ந்தெடுங்கள்.')); return go({ view: 'leaders' }); };
  const story = has(s, 'story', 'stories', 'article', 'news', 'கதை', 'செய்தி', 'கட்டுரை'), pic = has(s, 'picture', 'photo', 'image', 'banner', 'background', 'படம்', 'படத்', 'புகைப்பட');
  if (has(s, 'add', 'new', 'write', 'create', 'publish', 'post', 'சேர்', 'புதிய', 'எழுத', 'வெளியிட') && (story || !pic)) return addStory;
  if (story || has(s, 'delete', 'remove', 'hide', 'translate', 'நீக்', 'மறை', 'மொழிபெயர்')) return editStory;
  if (pic) return changePicture;
  if (has(s, 'word', 'text', 'page', 'sentence', 'spelling', 'heading', 'about us', 'privacy', 'terms', 'mission', 'vision', 'உரை', 'சொல்', 'பக்க', 'வாக்கிய', 'எழுத்துப்பிழை')) return changeWords;
  const found = S.stories.find((x) => [x.title.en, x.title.ta].some((n) => n && s.length > 3 && n.toLowerCase().includes(s)));
  return found ? () => editStory(found) : null;
}
const tell = async (text) => { say(text); };
async function menu() {
  const me = ++run; unsaved = false; chat.replaceChildren(); say(t(`Hello ${S.me.name}. What would you like to do? Choose one, or type it in your own words.`, `வணக்கம் ${S.me.name}. என்ன செய்ய விரும்புகிறீர்கள்? ஒன்றைத் தேர்ந்தெடுங்கள் அல்லது உங்கள் சொற்களில் எழுதுங்கள்.`));
  try {
    for (;;) {
      const a = await type({ options: JOBS(), limit: 300 }); const job = typeof a === 'function' ? a : understand(a.typed);
      if (job) { await job(); unsaved = false; } else say(t('Sorry, I did not understand that. I can help with stories, pictures, page text and contact details. For other changes to the website, ask the website team.', 'மன்னிக்கவும், புரியவில்லை. கதைகள், படங்கள், பக்க உரை, தொடர்பு விவரங்களுக்கு நான் உதவ முடியும். மற்ற மாற்றங்களுக்கு இணையதளக் குழுவைக் கேளுங்கள்.'));
      say(t('What next?', 'அடுத்து என்ன?'));
    }
  } catch (e) { if (e !== STOP && me === run) { console.error(e); say(t('Something went wrong. Choose “Start again”.', 'ஏதோ தவறு நேர்ந்தது. “மீண்டும் தொடங்கு” என்பதைத் தேர்ந்தெடுங்கள்.')); } }
}

const show = (s) => { for (const l of s.title.en && s.title.ta ? ['en', 'ta'] : [lang()]) add(seen(s, l)); };
async function addStory() {
  const s = { once: newOnce(), title: {}, body: {}, date: day() }, later = t('Skip, add it later', 'இப்போது வேண்டாம், பிறகு சேர்க்கிறேன்');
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
    const p = type({ long: k === 'body', limit: k === 'body' ? 20000 : 160, l }); ask.querySelector('textarea').value = given = s[k][l] || ''; n[k][l] = await p;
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
/** Asks for new words in place of the old ones, which are already in the box. */
const retype = (old, o) => { const p = type(o); ask.querySelector('textarea').value = given = old; return p; };
/** Shows the change on the real page if wanted, then asks for a clear yes. */
async function agree(look) {
  for (;;) {
    const a = await choose([[t('Yes, save it', 'ஆம், சேமி'), 'yes', true], [t('Show me the page first', 'முதலில் பக்கத்தைக் காட்டு'), 'look'], [t('No, leave it as it was', 'வேண்டாம், முன்பு போலவே இருக்கட்டும்'), 'no']]);
    if (a !== 'look') { if (a === 'no') say(t('Nothing was changed.', 'எதுவும் மாற்றப்படவில்லை.')); return a === 'yes'; }
    const me = run; await look(); if (me !== run) throw STOP; say(t('Save this on the website?', 'இதை இணையதளத்தில் சேமிக்கவா?'));
  }
}
async function changeWords() {
  if (!hasWords()) return say(t('The page text could not be loaded. Check the internet and open the panel again.', 'பக்க உரையை ஏற்ற முடியவில்லை. இணையத்தைச் சரிபார்த்து, பலகத்தை மீண்டும் திறங்கள்.'));
  let hit = null; const short = (s) => (s.length > 80 ? s.slice(0, 80).trimEnd() + '…' : s);
  say(t('Type a few of the words you want to change, exactly as you see them on the website. Or choose a page.', 'மாற்ற விரும்பும் சில சொற்களை இணையதளத்தில் உள்ளபடியே எழுதுங்கள். அல்லது ஒரு பக்கத்தைத் தேர்ந்தெடுங்கள்.'));
  while (!hit) {
    const a = await type({ options: PAGES.map((p) => [t(...p.name), p]), limit: 200 });
    if (!a.typed) {
      say(t('Which part of the page?', 'பக்கத்தின் எந்தப் பகுதி?')); const p = await choose(a.parts.map((x) => [partName(x), x])), fs = fieldsOf(p);
      if (fs.length > 1) say(t('Which words?', 'எந்த உரை?')); hit = { pg: a, p, f: fs.length > 1 ? await choose(fs.map((f) => [`${f.label}: ${short(toText(now(lang(), f.place), 'words'))}`, f])) : fs[0] }; break;
    }
    const found = find(a.typed); if (!found.length) { say(t('I could not find these words. Try fewer words, or choose a page.', 'இந்தச் சொற்கள் கிடைக்கவில்லை. குறைவான சொற்களை எழுதுங்கள் அல்லது ஒரு பக்கத்தைத் தேர்ந்தெடுங்கள்.')); continue; }
    say(found.length > 1 ? t('I found these. Which one?', 'இவை கிடைத்தன. எது?') : t('I found it. Is it this one?', 'கிடைத்தது. இதுவா?'));
    hit = await choose([...found.slice(0, 8).map((x) => [`${t(...x.pg.name)}: ${short(x.text)}`, x]), [t('None of these', 'இவற்றில் எதுவும் இல்லை'), null]]);
    if (!hit) say(t('Type other words, or choose a page.', 'வேறு சொற்களை எழுதுங்கள் அல்லது ஒரு பக்கத்தைத் தேர்ந்தெடுங்கள்.'));
  }
  const { pg, p, f } = hit, changes = [], long = f.kind !== 'line' && f.kind !== 'words', keep = t('Keep it as it is', 'அப்படியே இருக்கட்டும்');
  for (const l of lang() === 'ta' ? ['ta', 'en'] : ['en', 'ta']) {
    say((l === 'en' ? t('This is the English now. Change it in the box below.', 'இதுதான் இப்போதைய ஆங்கில உரை. கீழே உள்ள பெட்டியில் மாற்றுங்கள்.') : t('This is the Tamil now. Change it in the box below.', 'இதுதான் இப்போதைய தமிழ் உரை. கீழே உள்ள பெட்டியில் மாற்றுங்கள்.')) + (f.kind === 'list' ? t(' Write one on each line.', ' ஒவ்வொரு வரியிலும் ஒன்றை எழுதுங்கள்.') : ''));
    const was = wasNow(l, f), old = toText(now(l, f.place), f.kind), v = await retype(old, { long, skip: keep, limit: long ? 3000 : Math.max(80, Math.round(old.length * 2.5)), l });
    if (v && v !== old.trim()) changes.push(change(l, f, v, was));
  }
  if (uneven(changes)) return say(uneven(changes));
  if (!changes.length) return say(t('Nothing was changed.', 'எதுவும் மாற்றப்படவில்லை.'));
  if (changes.length === 1) say(changes[0].lang === 'en' ? t('Only the English changes. Tamil visitors still see the old words.', 'ஆங்கிலம் மட்டும் மாறும். தமிழ்ப் பார்வையாளர்களுக்குப் பழைய உரையே தெரியும்.') : t('Only the Tamil changes. English visitors still see the old words.', 'தமிழ் மட்டும் மாறும். ஆங்கிலப் பார்வையாளர்களுக்குப் பழைய உரையே தெரியும்.'));
  say(t('Save this on the website?', 'இதை இணையதளத்தில் சேமிக்கவா?'));
  if (await agree(() => preview(pg.url, { text: withChanges(changes) }, lookFor(changes))) && (await save(...saveWords(pg, p, changes)))) say(t('Done. The new words are on the website.', 'முடிந்தது. புதிய உரை இணையதளத்தில் உள்ளது.'));
}
async function changeInfo() {
  if (!hasWords()) return changeWords();
  const v = infoNow(), was = S.info; say(t('Which one?', 'எதை மாற்ற வேண்டும்?'));
  const k = await choose([[t('Email shown to visitors', 'பார்வையாளர்களுக்குக் காட்டப்படும் மின்னஞ்சல்'), 'email'], [t('Registered office', 'பதிவு அலுவலகம்'), 'office'], ...SOCIAL.map(([id, n]) => [n, 'social.' + id])]);
  const soc = k.startsWith('social.') && k.slice(7), old = soc ? v.social[soc] || '' : k === 'office' ? v.office.join('\n') : v[k];
  say(k === 'email' ? t('Type the new email address.', 'புதிய மின்னஞ்சல் முகவரியை எழுதுங்கள்.') : k === 'office' ? t('Type the new address, one part on each line.', 'புதிய முகவரியை எழுதுங்கள்; ஒவ்வொரு பகுதியும் ஒரு வரியில்.') : t('Paste the whole link, starting with https://', 'https:// உடன் தொடங்கும் முழு இணைப்பை ஒட்டுங்கள்.'));
  const a = await retype(old, { long: k === 'office', limit: 400, skip: old && k !== 'email' && k !== 'office' ? t('Remove it from the website', 'இணையதளத்திலிருந்து நீக்கு') : undefined });
  if (soc) { if (a) v.social[soc] = asLink(a); else delete v.social[soc]; } else v[k] = k === 'office' ? a.split('\n').map((x) => x.trim()).filter(Boolean) : k === 'email' ? a : asLink(a);
  say(t('Save this on the website?', 'இதை இணையதளத்தில் சேமிக்கவா?'));
  if (await agree(() => preview('/contact', { info: v }, () => (soc ? '' : k === 'office' ? v.office[0] : k === 'email' ? v.email : ''))) && (await save('info', { was, value: v, title: INFO_TITLE }))) say(t('Done. It is on the website now.', 'முடிந்தது. இப்போது இணையதளத்தில் உள்ளது.'));
}
async function readMessages() {
  await go('messages'); say(S.newMessages ? t(`I opened Messages. ${S.newMessages} new.`, `செய்திகளைத் திறந்துள்ளேன். புதியவை: ${S.newMessages}.`) : t('I opened Messages. There are no new ones.', 'செய்திகளைத் திறந்துள்ளேன். புதியவை இல்லை.'));
}
async function seeVolunteers() {
  await go('volunteers'); say(S.newVolunteers ? t(`I opened Volunteers. ${S.newVolunteers} new.`, `தன்னார்வலர்களைத் திறந்துள்ளேன். புதியவர்கள்: ${S.newVolunteers}.`) : t('I opened Volunteers. There are no new ones.', 'தன்னார்வலர்களைத் திறந்துள்ளேன். புதியவர்கள் இல்லை.'));
}
async function openEvents() {
  await go('events'); say(t('I opened Events. Choose “Add an event”, or choose an event to change it.', 'நிகழ்வுகளைத் திறந்துள்ளேன். “நிகழ்வைச் சேர்” என்பதை அல்லது மாற்ற வேண்டிய நிகழ்வைத் தேர்ந்தெடுங்கள்.'));
}
async function seeParticipants() {
  await go('participants'); say(S.newParticipants ? t(`I opened Participants. ${S.newParticipants} new.`, `பங்கேற்பாளர்களைத் திறந்துள்ளேன். புதியவர்கள்: ${S.newParticipants}.`) : t('I opened Participants. There are no new ones.', 'பங்கேற்பாளர்களைத் திறந்துள்ளேன். புதியவர்கள் இல்லை.'));
}
async function undo() {
  const x = S.history[0], { newest } = S; if (!x) return say(t('There is nothing to undo.', 'திரும்பப் பெற எதுவும் இல்லை.'));
  say(t(`The last change was:\n${told(x)}\n${x.who}, ${when(x.at)}\n\nUndo it?`, `கடைசி மாற்றம்:\n${told(x)}\n${x.who}, ${when(x.at)}\n\nதிரும்பப் பெறவா?`));
  if (!(await choose([[t('Yes, undo it', 'ஆம், திரும்பப் பெறு'), true, true], [t('No, keep it', 'வேண்டாம், இருக்கட்டும்'), false]]))) return say(t('Nothing was changed.', 'எதுவும் மாற்றப்படவில்லை.'));
  if (await save('undo', { id: x.id, newest })) say(t('Done. The website is as it was before.', 'முடிந்தது. இணையதளம் முன்பு இருந்தபடி உள்ளது.'));
}
