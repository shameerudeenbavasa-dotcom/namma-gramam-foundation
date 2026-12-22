// Messages that visitors send from the website's contact form.
import { api, busy, errP, h, S, showCount, sure, t, toast, when } from './app.js';

const ABOUT = { general: ['General enquiry', 'பொதுவான விசாரணை'], volunteer: ['Volunteering', 'தன்னார்வப் பணி'], partnership: ['Partnership', 'கூட்டாண்மை'], collaboration: ['Programme collaboration', 'திட்ட ஒத்துழைப்பு'], other: ['Other', 'மற்றவை'] };
const contact = (label, value, href) => h('p', {}, h('span', { className: 'note' }, label + ': '), h('a', { href }, value));

function card(m, again) {
  const er = errP(), reply = `mailto:${m.email}?subject=${encodeURIComponent('Re: Namma Gramam Foundation')}`;
  return h('li', { className: 'card message' }, h('div', { className: 'tags', style: 'margin:0 0 8px' }, !m.done && h('span', { className: 'tag warn' }, t('New', 'புதியது')), h('span', { className: 'tag' }, t(...(ABOUT[m.enquiry] || ABOUT.other)))),
    h('h3', {}, m.name), h('p', { className: 'note' }, when(m.at) + (m.organisation ? ', ' + m.organisation : '')), h('p', { className: 'words' }, m.message),
    contact(t('Email', 'மின்னஞ்சல்'), m.email, reply), contact(t('Phone', 'தொலைபேசி'), m.phone, 'tel:' + m.phone.replace(/[^\d+]/g, '')), er,
    h('div', { className: 'row' }, h('a', { className: 'btn main', href: reply }, t('Reply by email', 'மின்னஞ்சலில் பதிலளி')),
      h('button', { type: 'button', className: 'btn', onclick: (e) => busy(e.currentTarget, er, async () => { await api('message-done', { id: m.id, done: !m.done }); await again(); toast(m.done ? t('Moved back to new.', 'புதியவற்றுக்கு மாற்றப்பட்டது.') : t('Marked as done.', 'முடிந்ததாகக் குறிக்கப்பட்டது.')); }) }, m.done ? t('Mark as new', 'புதியதாகக் குறி') : t('Mark as done', 'முடிந்ததாகக் குறி')),
      h('button', { type: 'button', className: 'link', style: 'color:#a61b1b', onclick: async (e) => { const b = e.currentTarget; if (await sure(t('Delete this message?', 'இந்தச் செய்தியை நீக்கவா?'), t(`The message from ${m.name} is deleted for good. This cannot be undone here.`, `${m.name} அனுப்பிய செய்தி நிரந்தரமாக நீக்கப்படும். இதை இங்கே மீட்க முடியாது.`), t('Delete', 'நீக்கு'))) busy(b, er, async () => { await api('message-delete', { id: m.id }); await again(); toast(t('Deleted.', 'நீக்கப்பட்டது.')); }); } }, t('Delete', 'நீக்கு'))));
}
export function messages() {
  const box = h('div', {}, h('p', { className: 'note', role: 'status' }, t('Loading…', 'ஏற்றப்படுகிறது…')));
  const load = async () => {
    try {
      const { messages: all } = await api('messages'), fresh = all.filter((m) => !m.done), done = all.filter((m) => m.done);
      S.newMessages = fresh.length; showCount();
      const wasOpen = box.querySelector('details')?.open;
      box.replaceChildren(fresh.length ? h('ul', { className: 'list' }, fresh.map((m) => card(m, load))) : h('p', { className: 'card' }, t('No new messages.', 'புதிய செய்திகள் இல்லை.')), ...(done.length ? [h('details', { open: !!wasOpen }, h('summary', {}, t(`Done (${done.length})`, `முடிந்தவை (${done.length})`)), h('ul', { className: 'list' }, done.map((m) => card(m, load))))] : []));
    } catch (e) { box.replaceChildren(h('p', { className: 'err', role: 'alert' }, e.message), h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn', onclick: load }, t('Try again', 'மீண்டும் முயல்க')))); }
  };
  load();
  return [h('h1', {}, t('Messages', 'செய்திகள்')), h('p', { className: 'note', style: 'margin-bottom:18px' }, t('Sent by visitors from the Contact page. No email is sent to you, so look here every day or two.', 'தொடர்புப் பக்கத்திலிருந்து பார்வையாளர்கள் அனுப்பியவை. உங்களுக்கு மின்னஞ்சல் வராது; எனவே ஓரிரு நாட்களுக்கு ஒருமுறை இங்கே பாருங்கள்.')), box];
}
