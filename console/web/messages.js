// What visitors send from the website: messages from the contact form, and volunteer registrations.
import { api, busy, errP, h, lang, S, showCount, sure, t, toast, when } from './app.js';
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
    note: () => t('Sent by visitors from the Contact page. No email is sent to you, so look here every day or two.', 'தொடர்புப் பக்கத்திலிருந்து பார்வையாளர்கள் அனுப்பியவை. உங்களுக்கு மின்னஞ்சல் வராது; எனவே ஓரிரு நாட்களுக்கு ஒருமுறை இங்கே பாருங்கள்.'),
    write: () => t('Reply by email', 'மின்னஞ்சலில் பதிலளி'), finish: () => t('Mark as done', 'முடிந்ததாகக் குறி'), finished: () => t('Marked as done.', 'முடிந்ததாகக் குறிக்கப்பட்டது.'), done: () => t('Done', 'முடிந்தவை'),
    ask: () => t('Delete this message?', 'இந்தச் செய்தியை நீக்கவா?'), gone: (m) => t(`The message from ${m.name} is deleted for good. This cannot be undone here.`, `${m.name} அனுப்பிய செய்தி நிரந்தரமாக நீக்கப்படும். இதை இங்கே மீட்க முடியாது.`),
    tag: (m) => t(...(ABOUT[m.enquiry] || ABOUT.other)), under: (m) => m.organisation, body: (m) => [h('p', { className: 'words' }, m.message)],
  },
  volunteer: {
    path: 'volunteers', count: 'newVolunteers', title: () => t('Volunteers', 'தன்னார்வலர்கள்'), none: () => t('No new registrations.', 'புதிய பதிவுகள் இல்லை.'), subject: 'Volunteering with Namma Gramam Foundation',
    note: () => t('People who registered on the website. No email is sent to you, so look here every day or two.', 'இணையதளத்தில் பதிவு செய்தவர்கள். உங்களுக்கு மின்னஞ்சல் வராது; எனவே ஓரிரு நாட்களுக்கு ஒருமுறை இங்கே பாருங்கள்.'),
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

function page(kind) {
  const k = KINDS[kind], box = h('div', {}, h('p', { className: 'note', role: 'status' }, t('Loading…', 'ஏற்றப்படுகிறது…')));
  const load = async () => {
    try {
      const { list: all } = await api(k.path), fresh = all.filter((m) => !m.done), done = all.filter((m) => m.done);
      S[k.count] = fresh.length; showCount();
      const wasOpen = box.querySelector('details')?.open, cards = (l) => h('ul', { className: 'list' }, l.map((m) => card(kind, m, load)));
      box.replaceChildren(...[k.list && all.length && h('div', { className: 'row', style: 'margin:0 0 18px' }, h('button', { type: 'button', className: 'btn', onclick: () => download(all) }, t('Download the list for Excel', 'பட்டியலை Excel-க்குப் பதிவிறக்கு'))),
        fresh.length ? cards(fresh) : h('p', { className: 'card' }, k.none()), done.length && h('details', { open: !!wasOpen }, h('summary', {}, `${k.done()} (${done.length})`), cards(done))].filter(Boolean));
    } catch (e) { box.replaceChildren(h('p', { className: 'err', role: 'alert' }, e.message), h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn', onclick: load }, t('Try again', 'மீண்டும் முயல்க')))); }
  };
  load();
  return [h('h1', {}, k.title()), h('p', { className: 'note', style: 'margin-bottom:18px' }, k.note()), box];
}
export const messages = () => page('message');
export const volunteers = () => page('volunteer');
