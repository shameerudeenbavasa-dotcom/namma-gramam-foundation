// Events: the list, and the form for one event. Whether an event is past, ongoing or upcoming follows from its dates.
import { api, busy, choosePhoto, dialog, errorText, errP, go, h, input, lang, mark, newOnce, niceDate, photoUrl, refresh, S, sendPhoto, sure, t, titleOf, toast } from './app.js';

const GROUPS = [['upcoming', 'Upcoming', 'வரவிருப்பவை'], ['ongoing', 'Ongoing', 'நடைபெறுபவை'], ['past', 'Past', 'நிறைவடைந்தவை']];
export const groupOf = (e) => (e.end < S.today ? 'past' : e.start > S.today ? 'upcoming' : 'ongoing');
const dates = (e) => (e.start === e.end ? niceDate(e.start) : `${niceDate(e.start)} – ${niceDate(e.end)}`) + (e.time ? `, ${e.time}` : '');
const missing = (e) => ['title', 'place', 'body'].map((k) => (e[k].en && !e[k].ta ? 'ta' : e[k].ta && !e[k].en ? 'en' : '')).find(Boolean);

function item(e) {
  const m = missing(e), g = groupOf(e);
  return h('li', {}, h('button', { type: 'button', className: 'item', onclick: () => go({ view: 'event', tab: 'events', id: e.id }) }, e.photo ? h('img', { src: photoUrl(e.photo), alt: '', loading: 'lazy' }) : h('span', { className: 'nophoto' }, t('No photo', 'படம் இல்லை')),
    h('div', {}, h('b', {}, titleOf(e.title)), h('span', { className: 'note' }, [dates(e), titleOf(e.place)].filter(Boolean).join(', ')), h('span', { className: 'tags' }, h('span', { className: 'tag ' + (e.live ? 'on' : '') }, e.live ? t('On the website', 'இணையதளத்தில் உள்ளது') : t('Not shown', 'காட்டப்படவில்லை')),
      e.live && g !== 'past' && h('span', { className: 'tag ' + (e.join ? 'on' : '') }, e.join ? t('Open for joining', 'சேரலாம்') : t('Joining is closed', 'சேர்வது மூடப்பட்டது')), m && h('span', { className: 'tag warn' }, m === 'ta' ? t('Tamil missing', 'தமிழ் இல்லை') : t('English missing', 'ஆங்கிலம் இல்லை'))))));
}
export function events() {
  return [h('h1', {}, t('Events', 'நிகழ்வுகள்')), h('p', { className: 'note' }, t('Events move from Upcoming to Ongoing to Past by themselves, using their dates.', 'நிகழ்வுகள் அவற்றின் தேதிகளின்படி தாமாகவே வரவிருப்பவை, நடைபெறுபவை, நிறைவடைந்தவை என மாறும்.')),
    h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn main', onclick: () => go({ view: 'event', tab: 'events' }) }, t('Add an event', 'நிகழ்வைச் சேர்')), h('button', { type: 'button', className: 'btn', onclick: () => go('participants') }, t('See who joined', 'சேர்ந்தவர்களைப் பார்'))),
    ...GROUPS.flatMap(([id, en, ta]) => {
      const list = S.events.filter((e) => groupOf(e) === id).sort((a, b) => (id === 'past' ? -1 : 1) * (a.start + a.time).localeCompare(b.start + b.time));
      return [h('h2', {}, t(en, ta)), list.length ? h('ul', { className: 'list' }, list.map(item)) : h('p', { className: 'note' }, t('No events here.', 'இங்கே நிகழ்வுகள் இல்லை.'))];
    })];
}

/** How the event will look on the website. */
function seen(e, l) {
  const at = (w) => w[l] || w.en || w.ta;
  return h('div', { className: 'seen' }, e.photo && h('img', { src: photoUrl(e.photo), alt: '' }), h('div', {}, h('span', { className: 'note' }, [dates(e), at(e.place)].filter(Boolean).join(', ')), h('h3', {}, at(e.title)), ...at(e.body).split(/\n\s*\n/).map((p) => h('p', {}, p))));
}

export function eventForm({ id }) {
  const old = S.events.find((e) => e.id === id); if (id && !old) return events();
  const e = old || { start: S.today, end: S.today, time: '', join: true }, first = old ? undefined : newOnce(), er = errP(), f = {}, touch = () => mark(true);
  let pic = e.photo ? structuredClone(e.photo) : null, join = e.join;
  const mk = (k, label, props, v, small) => { const [l, i] = input(label, { value: v || '', oninput: touch, ...props }, small); f[k] = i; return l; };
  const both = (k, en, ta, small, props, v) => h('div', { className: 'field' }, small && h('p', { className: 'note', style: 'margin-bottom:8px' }, small), h('div', { className: 'two' }, mk(k + 'En', en, { lang: 'en', ...props }, v?.en), mk(k + 'Ta', ta, { lang: 'ta', ...props }, v?.ta)));
  const shot = h('div', { className: 'shot' }), alts = both('alt', t('What the photo shows, in English', 'படத்தில் என்ன உள்ளது, ஆங்கிலத்தில்'), t('What the photo shows, in Tamil', 'படத்தில் என்ன உள்ளது, தமிழில்'), t('Read aloud to visitors who cannot see the photo. You can leave this empty.', 'படத்தைப் பார்க்க முடியாதவர்களுக்கு வாசிக்கப்படும். காலியாக விடலாம்.'), { maxLength: 200 }, pic?.alt);
  const drawShot = () => {
    alts.hidden = !pic;
    shot.replaceChildren(...[pic && h('img', { src: photoUrl(pic), alt: '' }), h('button', { type: 'button', className: 'btn', onclick: async (ev) => { const b = ev.currentTarget, file = await choosePhoto(); if (file) await busy(b, er, async () => { b.textContent = t('Sending the photo…', 'படம் அனுப்பப்படுகிறது…'); try { pic = await sendPhoto(file); touch(); } finally { drawShot(); } }); } }, pic ? t('Choose another photo', 'வேறு படத்தைத் தேர்ந்தெடு') : t('Choose a photo', 'படத்தைத் தேர்ந்தெடு')),
      pic && h('button', { type: 'button', className: 'link', onclick: () => { pic = null; touch(); drawShot(); } }, t('Remove the photo', 'படத்தை நீக்கு'))].filter(Boolean));
  };
  const joins = h('div', { className: 'opts', role: 'group', 'aria-label': t('Can visitors join?', 'பார்வையாளர்கள் சேரலாமா?') }), drawJoins = () => joins.replaceChildren(...[[true, t('Yes, show the Join button', 'ஆம், சேரும் பொத்தானைக் காட்டு')], [false, t('No', 'இல்லை')]].map(([v, l]) => h('button', { type: 'button', 'aria-pressed': join === v, onclick: () => { join = v; touch(); drawJoins(); } }, l)));
  drawShot(); drawJoins();
  const w = (k) => ({ en: f[k + 'En'].value, ta: f[k + 'Ta'].value });
  const value = (live) => ({ id: old?.id, updated: old?.updated, once: first, live, join, start: f.start.value, end: f.end.value || f.start.value, time: f.time.value, title: w('title'), place: w('place'), body: w('body'), photo: pic && { ...pic, alt: w('alt') } });
  const save = (live) => (ev) => busy(ev.currentTarget, er, async () => { await api('event', value(live)); mark(false, 'events'); await refresh(); scrollTo(0, 0); toast(live ? t('Saved. It is on the website now.', 'சேமிக்கப்பட்டது. இப்போது இணையதளத்தில் உள்ளது.') : t('Saved. Visitors cannot see it.', 'சேமிக்கப்பட்டது. பார்வையாளர்களுக்குத் தெரியாது.')); });
  const look = async () => {
    const v = value(true), wrong = !v.title.en.trim() && !v.title.ta.trim() ? 'need-title' : !v.start ? 'need-date' : v.end < v.start ? 'end-first' : ''; er.textContent = wrong && errorText(wrong); if (wrong) return;
    for (let l = lang(); ; l = l === 'en' ? 'ta' : 'en') if ((await dialog(t('How it will look', 'எப்படித் தெரியும்'), [seen(v, l)], [[l === 'en' ? 'தமிழ்' : 'English', 'swap'], [t('Close', 'மூடு'), null, 'main']])) !== 'swap') return;
  };
  const start = mk('start', t('First day', 'முதல் நாள்'), { type: 'date' }, e.start), end = mk('end', t('Last day', 'கடைசி நாள்'), { type: 'date' }, e.end);
  // A one-day event stays a one-day event when its date is changed.
  let was = e.start; f.start.onchange = () => { if (!f.end.value || f.end.value === was || f.end.value < f.start.value) f.end.value = f.start.value; was = f.start.value; };
  return [h('button', { type: 'button', className: 'link', onclick: () => go('events') }, t('‹ All events', '‹ எல்லா நிகழ்வுகளும்')), h('h1', {}, old ? t('Change this event', 'இந்த நிகழ்வை மாற்று') : t('Add an event', 'நிகழ்வைச் சேர்')),
    h('form', { className: 'card', onsubmit: (ev) => ev.preventDefault() },
      both('title', t('Name in English', 'பெயர், ஆங்கிலத்தில்'), t('Name in Tamil', 'பெயர், தமிழில்'), t('If one language is empty, visitors see the other one.', 'ஒரு மொழி காலியாக இருந்தால், மற்ற மொழி காட்டப்படும்.'), { maxLength: 160 }, e.title),
      h('div', { className: 'field' }, h('div', { className: 'two' }, start, end)), h('div', { className: 'field', style: 'max-width:260px' }, mk('time', t('Starts at', 'தொடங்கும் நேரம்'), { type: 'time' }, e.time, t('You can leave this empty', 'காலியாக விடலாம்'))),
      both('place', t('Place in English', 'இடம், ஆங்கிலத்தில்'), t('Place in Tamil', 'இடம், தமிழில்'), '', { maxLength: 200 }, e.place),
      both('body', t('About the event, in English', 'நிகழ்வைப் பற்றி, ஆங்கிலத்தில்'), t('About the event, in Tamil', 'நிகழ்வைப் பற்றி, தமிழில்'), t('Leave an empty line to start a new paragraph.', 'புதிய பத்திக்கு ஒரு வரியைக் காலியாக விடுங்கள்.'), { rows: 6, maxLength: 20000 }, e.body),
      h('div', { className: 'field' }, h('p', { className: 'lbl' }, t('Photo', 'படம்')), shot), alts,
      h('div', { className: 'field' }, h('p', { className: 'lbl' }, t('Can visitors join?', 'பார்வையாளர்கள் சேரலாமா?')), h('p', { className: 'note', style: 'margin-bottom:8px' }, t('The button goes away by itself after the last day.', 'கடைசி நாளுக்குப் பிறகு பொத்தான் தானாகவே மறைந்துவிடும்.')), joins), er,
      h('div', { className: 'bar' }, h('button', { type: 'button', className: 'btn main', onclick: save(true) }, e.live ? t('Save changes', 'மாற்றங்களைச் சேமி') : t('Put on the website', 'இணையதளத்தில் வெளியிடு')), h('button', { type: 'button', className: 'btn', onclick: save(false) }, e.live ? t('Take off the website', 'இணையதளத்திலிருந்து எடு') : t('Save for later', 'பிறகுக்காகச் சேமி')), h('button', { type: 'button', className: 'link', onclick: look }, t('See how it looks', 'எப்படித் தெரியும் எனப் பார்')),
        old && h('button', { type: 'button', className: 'link', style: 'color:#a61b1b', onclick: async (ev) => { const b = ev.currentTarget; if (await sure(t('Delete this event?', 'இந்த நிகழ்வை நீக்கவா?'), t('It is removed from the website. You can bring it back under “Undo a change”. People who joined stay in the Participants list.', 'இணையதளத்திலிருந்து நீக்கப்படும். “மாற்றத்தைத் திரும்பப் பெறு” பகுதியில் மீட்கலாம். சேர்ந்தவர்கள் பங்கேற்பாளர்கள் பட்டியலில் இருப்பார்கள்.'), t('Delete', 'நீக்கு'))) busy(b, er, async () => { await api('event-delete', { id: old.id }); mark(false, 'events'); await refresh(); toast(t('Deleted.', 'நீக்கப்பட்டது.')); }); } }, t('Delete', 'நீக்கு'))))];
}
