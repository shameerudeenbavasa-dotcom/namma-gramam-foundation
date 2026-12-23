// What visitors send from the website: messages from the contact form, and volunteer registrations.
import { api, busy, errorText, errP, go, h, input, lang, refresh, S, showCount, sure, t, toast, when } from './app.js';
import { hasWords, now } from './text.js';

const ABOUT = { general: ['General enquiry', 'பொதுவான விசாரணை'], volunteer: ['Volunteering', 'தன்னார்வப் பணி'], partnership: ['Partnership', 'கூட்டாண்மை'], collaboration: ['Programme collaboration', 'திட்ட ஒத்துழைப்பு'], other: ['Other', 'மற்றவை'] };
const STATUS = { school: ['School student', 'பள்ளி மாணவர்'], college: ['College student', 'கல்லூரி மாணவர்'], working: ['Working professional', 'பணிபுரிபவர்'], business: ['Entrepreneur or self-employed', 'தொழில்முனைவோர் / சுயதொழில் செய்பவர்'], other: ['Other', 'மற்றவை'] };
const status = (m) => (m.status === 'other' ? m.statusOther : t(...STATUS[m.status]));
/** Areas and modes are saved in English; this finds the same line in the language being read. */
const inWords = (list, v) => { const at = hasWords() ? now('en', 'change.volunteer.' + list).indexOf(v) : -1; return (at >= 0 && now(lang(), 'change.volunteer.' + list)[at]) || v; };
const fact = (label, value, href) => h('p', {}, h('span', { className: 'note' }, label + ': '), href ? h('a', { href, ...(href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {}) }, value) : value);
/** WhatsApp needs the country code. A plain ten-digit number is an Indian one. */
const whatsApp = (phone) => { const n = phone.replace(/\D/g, '').replace(/^0+/, ''); return 'https://wa.me/' + (n.length === 10 ? '91' + n : n); };

const KINDS = {
  message: {
    path: 'messages', count: 'newMessages', title: () => t('Messages', 'செய்திகள்'), none: () => t('No new messages.', 'புதிய செய்திகள் இல்லை.'), subject: 'Re: Namma Gramam Foundation',
    note: () => t('Sent by visitors from the Contact page.', 'தொடர்புப் பக்கத்திலிருந்து பார்வையாளர்கள் அனுப்பியவை.'),
    write: () => t('Reply by email', 'மின்னஞ்சலில் பதிலளி'), finish: () => t('Mark as done', 'முடிந்ததாகக் குறி'), finished: () => t('Marked as done.', 'முடிந்ததாகக் குறிக்கப்பட்டது.'), done: () => t('Done', 'முடிந்தவை'),
    ask: () => t('Delete this message?', 'இந்தச் செய்தியை நீக்கவா?'), gone: (m) => t(`The message from ${m.name} is deleted for good. This cannot be undone here.`, `${m.name} அனுப்பிய செய்தி நிரந்தரமாக நீக்கப்படும். இதை இங்கே மீட்க முடியாது.`),
    tag: (m) => t(...(ABOUT[m.enquiry] || ABOUT.other)), under: (m) => m.organisation, body: (m) => [h('p', { className: 'words' }, m.message)],
  },
  volunteer: {
    path: 'volunteers', count: 'newVolunteers', title: () => t('Volunteers', 'தன்னார்வலர்கள்'), none: () => t('No new registrations.', 'புதிய பதிவுகள் இல்லை.'), subject: 'Volunteering with Namma Gramam Foundation',
    note: () => t('People who registered on the website.', 'இணையதளத்தில் பதிவு செய்தவர்கள்.'),
    write: () => t('Write an email', 'மின்னஞ்சல் எழுது'), finish: () => t('Mark as contacted', 'தொடர்புகொண்டதாகக் குறி'), finished: () => t('Marked as contacted.', 'தொடர்புகொண்டதாகக் குறிக்கப்பட்டது.'), done: () => t('Contacted', 'தொடர்புகொண்டவர்கள்'),
    ask: () => t('Delete this registration?', 'இந்தப் பதிவை நீக்கவா?'), gone: (m) => t(`The registration of ${m.name} is deleted for good. This cannot be undone here.`, `${m.name} அவர்களின் பதிவு நிரந்தரமாக நீக்கப்படும். இதை இங்கே மீட்க முடியாது.`),
    tag: status, under: (m) => m.city, wa: true, list: true,
    body: (m) => [fact(t('Interested in', 'ஆர்வம்'), m.interests.map((x) => inWords('interestAreas', x)).join(', ')), fact(t('How', 'முறை'), inWords('modes', m.mode)), m.why && h('p', { className: 'words' }, m.why)],
  },
};

function card(kind, m, again) {
  const k = KINDS[kind], er = errP(), write = `mailto:${m.email}?subject=${encodeURIComponent(k.subject)}`;
  return h('li', { className: 'card message' }, h('div', { className: 'tags', style: 'margin:0 0 8px' }, !m.done && h('span', { className: 'tag warn' }, t('New', 'புதியது')), h('span', { className: 'tag' }, k.tag(m))),
    h('h3', {}, m.name), h('p', { className: 'note' }, [when(m.at), k.under(m)].filter(Boolean).join(', ')), k.body(m),
    fact(t('Email', 'மின்னஞ்சல்'), m.email, write), fact(t('Phone', 'தொலைபேசி'), m.phone, 'tel:' + m.phone.replace(/[^\d+]/g, '')), er,
    h('div', { className: 'row' }, h('a', { className: 'btn main', href: write }, k.write()), k.wa && h('a', { className: 'btn', href: whatsApp(m.phone), target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp'),
      h('button', { type: 'button', className: 'btn', onclick: (e) => busy(e.currentTarget, er, async () => { await api(kind + '-done', { id: m.id, done: !m.done }); await again(); toast(m.done ? t('Moved back to new.', 'புதியவற்றுக்கு மாற்றப்பட்டது.') : k.finished()); }) }, m.done ? t('Mark as new', 'புதியதாகக் குறி') : k.finish()),
      h('button', { type: 'button', className: 'link', style: 'color:#a61b1b', onclick: async (e) => { const b = e.currentTarget; if (await sure(k.ask(), k.gone(m), t('Delete', 'நீக்கு'))) busy(b, er, async () => { await api(kind + '-delete', { id: m.id }); await again(); toast(t('Deleted.', 'நீக்கப்பட்டது.')); }); } }, t('Delete', 'நீக்கு'))));
}

/** Text a visitor typed must not run as a formula when the list is opened in Excel or Google Sheets. */
const cell = (v) => '"' + (/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""') + '"';
export function sheet(all) {
  const rows = all.map((m) => [new Date(m.at * 1000).toLocaleDateString('en-CA'), m.name, m.phone, m.email, m.city, status(m), m.interests.map((x) => inWords('interestAreas', x)).join('; '), inWords('modes', m.mode), m.why, m.done ? t('Yes', 'ஆம்') : t('No', 'இல்லை')]);
  const head = [t('Date', 'தேதி'), t('Name', 'பெயர்'), t('Phone', 'தொலைபேசி'), t('Email', 'மின்னஞ்சல்'), t('City or district', 'நகரம் / மாவட்டம்'), t('Current status', 'தற்போதைய நிலை'), t('Areas of interest', 'ஆர்வமுள்ள பகுதிகள்'), t('How', 'முறை'), t('Why', 'காரணம்'), t('Contacted', 'தொடர்புகொண்டாயிற்று')];
  return '\ufeff' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}
function download(all) {
  const a = h('a', { href: URL.createObjectURL(new Blob([sheet(all)], { type: 'text/csv' })), download: `ngf-volunteers-${new Date().toLocaleDateString('en-CA')}.csv` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

/* ---------- email alerts ---------- */
function alertNote() {
  const a = S.alerts, open = (label) => S.people && h('button', { type: 'button', className: 'link', onclick: () => go('account') }, label);
  if (a.on && !a.problem) return t('An email alert is sent when someone new arrives.', 'புதிதாக யாராவது வந்தால் மின்னஞ்சல் அறிவிப்பு அனுப்பப்படும்.');
  return h('span', {}, (a.on ? t('The last email alert could not be sent, so look here every day or two.', 'கடைசி மின்னஞ்சல் அறிவிப்பை அனுப்ப முடியவில்லை; எனவே ஓரிரு நாட்களுக்கு ஒருமுறை இங்கே பாருங்கள்.') : t('Email alerts are off, so look here every day or two.', 'மின்னஞ்சல் அறிவிப்புகள் இயக்கத்தில் இல்லை; எனவே ஓரிரு நாட்களுக்கு ஒருமுறை இங்கே பாருங்கள்.')) + ' ', open(a.on ? t('See why', 'காரணத்தைப் பார்') : t('Turn on email alerts', 'மின்னஞ்சல் அறிவிப்புகளை இயக்கு')));
}
/** Shown to main admins on the People page. */
export function alertsCard() {
  const a = S.alerts, er = errP(), ok = h('button', { className: 'btn main' }, a.on ? t('Save and send a test email', 'சேமித்து, சோதனை மின்னஞ்சல் அனுப்பு') : t('Turn on and send a test email', 'இயக்கி, சோதனை மின்னஞ்சல் அனுப்பு'));
  const [l1, to] = input(t('Who gets the alerts', 'யாருக்கு அறிவிப்பு வர வேண்டும்'), { rows: 2, style: 'min-height:80px', maxLength: 600, required: true, value: (a.to || []).join('\n') }, t('One email address on each line, up to 5', 'ஒவ்வொரு வரியிலும் ஒரு மின்னஞ்சல் முகவரி; அதிகபட்சம் 5'));
  const [l2, from] = input(t('Gmail address that sends them', 'அவற்றை அனுப்பும் Gmail முகவரி'), { inputMode: 'email', maxLength: 120, required: true, value: a.from || '' }, t('It can be the same address', 'அதே முகவரியாகவும் இருக்கலாம்'));
  const [l3, pw] = input(t('App password of that Gmail', 'அந்த Gmail-இன் App password'), { type: 'password', autocomplete: 'off', maxLength: 40 }, a.on ? t('Leave empty to keep the saved one', 'சேமித்ததையே பயன்படுத்த, காலியாக விடுங்கள்') : t('16 letters that Google makes for you. It is not your normal password.', 'Google உருவாக்கித் தரும் 16 எழுத்துகள். இது உங்கள் வழக்கமான கடவுச்சொல் அல்ல.'));
  const save = async () => { await api('alerts', { to: to.value.split(/[\s,;]+/).filter(Boolean), from: from.value.trim(), password: pw.value }); await refresh(); toast(t('Saved. A test email is on its way.', 'சேமிக்கப்பட்டது. சோதனை மின்னஞ்சல் அனுப்பப்பட்டது.')); };
  return h('form', { className: 'card', id: 'alerts', onsubmit: (e) => { e.preventDefault(); busy(ok, er, save); } }, h('h2', { style: 'margin-top:0' }, t('Email alerts', 'மின்னஞ்சல் அறிவிப்புகள்'), ' ', h('span', { className: 'tag ' + (a.on && !a.problem ? 'on' : 'warn') }, !a.on ? t('Off', 'இயக்கத்தில் இல்லை') : a.problem ? t('Problem', 'சிக்கல்') : t('On', 'இயக்கத்தில் உள்ளது'))),
    h('p', { className: 'note' }, t('Get an email when someone sends a message or registers as a volunteer. It says how many are new, not who they are. Several in ten minutes come as one email.', 'யாராவது செய்தி அனுப்பினால் அல்லது தன்னார்வலராகப் பதிவு செய்தால் மின்னஞ்சல் வரும். எத்தனை புதியவை என்று மட்டும் சொல்லும்; யார் என்று சொல்லாது. பத்து நிமிடத்திற்குள் வருபவை ஒரே மின்னஞ்சலாக வரும்.')),
    a.problem && h('p', { className: 'err' }, errorText(a.problem)), h('div', { className: 'field' }, l1), h('div', { className: 'field' }, l2), h('div', { className: 'field' }, l3),
    h('details', { style: 'margin-top:12px' }, h('summary', { style: 'font-size:17px' }, t('How to get an app password', 'App password பெறுவது எப்படி')), h('ol', {}, h('li', {}, t('Sign in to that Gmail and turn on 2-Step Verification, if it is off.', 'அந்த Gmail-இல் உள்நுழைந்து, 2-Step Verification இயக்கத்தில் இல்லையெனில் இயக்குங்கள்.')), h('li', {}, t('Open ', 'இந்தப் பக்கத்தைத் திறங்கள்: '), h('a', { href: 'https://myaccount.google.com/apppasswords', target: '_blank', rel: 'noopener noreferrer' }, 'myaccount.google.com/apppasswords')), h('li', {}, t('Type a name, such as NGF website, and choose Create.', 'NGF website போன்ற ஒரு பெயரை எழுதி, Create என்பதைத் தேர்ந்தெடுங்கள்.')), h('li', {}, t('Copy the 16 letters and paste them above.', '16 எழுத்துகளை நகலெடுத்து மேலே ஒட்டுங்கள்.')))), er,
    h('div', { className: 'row' }, ok, a.on && h('button', { type: 'button', className: 'btn', onclick: async (e) => { const b = e.currentTarget; if (await sure(t('Turn off email alerts?', 'மின்னஞ்சல் அறிவிப்புகளை நிறுத்தவா?'), t('The saved app password is deleted too.', 'சேமித்த App password-உம் நீக்கப்படும்.'), t('Turn off', 'நிறுத்து'))) busy(b, er, async () => { await api('alerts-off', {}); await refresh(); toast(t('Email alerts are off.', 'மின்னஞ்சல் அறிவிப்புகள் நிறுத்தப்பட்டன.')); }); } }, t('Turn off', 'நிறுத்து'))));
}

const nearlyFull = (kind, n) => h('p', { className: 'card err', role: 'status' }, t(`Nearly full: there is room for ${n} more. When it is full, the form on the website stops working. Please delete finished ones.`, `கிட்டத்தட்ட நிரம்பிவிட்டது: இன்னும் ${n} மட்டுமே சேமிக்க முடியும். நிரம்பினால் இணையதளப் படிவம் வேலை செய்யாது. முடிந்தவற்றை நீக்குங்கள்.`));
/** For the home screen. */
export const fullNotes = () => ['message', 'volunteer'].filter((k) => S.nearlyFull[k]).map((k) => h('button', { type: 'button', className: 'link err', onclick: () => go(KINDS[k].path) }, `${KINDS[k].title()}: ${t('nearly full. Please delete finished ones.', 'கிட்டத்தட்ட நிரம்பிவிட்டது. முடிந்தவற்றை நீக்குங்கள்.')}`));
function clearDone(kind, done, again) {
  const er = errP();
  return h('div', {}, er, h('div', { className: 'row', style: 'margin:12px 0' }, h('button', { type: 'button', className: 'btn', onclick: async (e) => { const b = e.currentTarget; if (await sure(t(`Delete all ${done.length} finished ones?`, `முடிந்த ${done.length} பதிவுகளையும் நீக்கவா?`), t('They are deleted for good. This cannot be undone here.', 'நிரந்தரமாக நீக்கப்படும். இதை இங்கே மீட்க முடியாது.') + (kind === 'volunteer' ? ' ' + t('Download the list for Excel first if you want to keep it.', 'வைத்திருக்க விரும்பினால், முதலில் பட்டியலை Excel-க்குப் பதிவிறக்குங்கள்.') : ''), t('Delete all', 'எல்லாவற்றையும் நீக்கு'))) busy(b, er, async () => { await api(kind + '-clear', { ids: done.map((m) => m.id) }); await again(); toast(t('Deleted.', 'நீக்கப்பட்டது.')); }); } }, t('Delete all finished ones', 'முடிந்த எல்லாவற்றையும் நீக்கு'))));
}

function page(kind) {
  const k = KINDS[kind], box = h('div', {}, h('p', { className: 'note', role: 'status' }, t('Loading…', 'ஏற்றப்படுகிறது…')));
  const load = async () => {
    try {
      const { list: all } = await api(k.path), fresh = all.filter((m) => !m.done), done = all.filter((m) => m.done);
      S[k.count] = fresh.length; S.room[kind] = S.most - all.length; S.nearlyFull[kind] = all.length >= S.nearly; showCount();
      const wasOpen = box.querySelector('details')?.open, cards = (l) => h('ul', { className: 'list' }, l.map((m) => card(kind, m, load)));
      box.replaceChildren(...[S.nearlyFull[kind] && nearlyFull(kind, S.room[kind]), k.list && all.length && h('div', { className: 'row', style: 'margin:0 0 18px' }, h('button', { type: 'button', className: 'btn', onclick: () => download(all) }, t('Download the list for Excel', 'பட்டியலை Excel-க்குப் பதிவிறக்கு'))),
        fresh.length ? cards(fresh) : h('p', { className: 'card' }, k.none()), done.length && h('details', { open: !!wasOpen }, h('summary', {}, `${k.done()} (${done.length})`), clearDone(kind, done, load), cards(done))].filter(Boolean));
    } catch (e) { box.replaceChildren(h('p', { className: 'err', role: 'alert' }, e.message), h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn', onclick: load }, t('Try again', 'மீண்டும் முயல்க')))); }
  };
  load();
  return [h('h1', {}, k.title()), h('p', { className: 'note', style: 'margin-bottom:18px' }, k.note() + ' ', alertNote()), box];
}
export const messages = () => page('message');
export const volunteers = () => page('volunteer');
