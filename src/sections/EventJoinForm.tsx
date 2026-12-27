import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Loader2, Mail, RotateCcw, Send } from 'lucide-react';
import { Button } from '../components/Button';
import { EventFacts } from '../components/EventCard';
import { EmailFallback, FormResult } from '../components/FormResult';
import { eventDates, pick, type SiteEvent } from '../data/siteContent';
import { en } from '../i18n/content.en';
import { useLanguage } from '../i18n/LanguageContext';
import { buildMailtoHref, CLOSED, HAS_SERVER, inputClass, isValidEmail, isValidPhone, newOnce, sendToServer } from '../utils/forms';

const EMPTY = { name: '', phone: '', email: '', city: '', people: '1', note: '' };
type Form = typeof EMPTY;
type Key = keyof Form;
const MOST_PEOPLE = 100;

export function EventJoinForm({ event }: { event: SiteEvent }) {
  const { c, language } = useLanguage();
  const f = c.events.form;
  const contact = c.contact.form;
  const title = pick(event.title, language);

  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Key, boolean>>>({});
  const [state, setState] = useState<'' | 'sending' | 'sent' | 'failed' | 'closed' | 'email'>('');
  const once = useRef(newOnce());

  const errorText: Partial<Record<Key, string>> = { name: contact.errors.name, phone: contact.errors.phone, email: contact.errors.email, ...f.errors };

  const update = (key: Key, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: false }));
  };

  // NGF reads the questions in English, whichever language the visitor uses.
  const emailText = () => {
    const q = en.events.form.fields;
    return [
      `Event: ${pick(event.title, 'en').text} (${eventDates(event, 'en')})`,
      ...(['name', 'phone', 'email', 'city', 'people', 'note'] as const).map((k) => `${q[k]}: ${form[k].trim()}`),
    ].join('\n');
  };
  const mailto = () => buildMailtoHref(`NGF Website — Joining an event (${form.name.trim()})`, emailText(), contact.tooLong);
  const openEmailApp = () => {
    setState('email');
    window.location.href = mailto();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const website = String(new FormData(e.currentTarget).get('website') ?? '');
    const people = /^\d{1,3}$/.test(form.people.trim()) ? Number(form.people) : 0;
    const wrong: Partial<Record<Key, boolean>> = {
      name: !form.name.trim(),
      phone: !isValidPhone(form.phone),
      city: !form.city.trim(),
      people: people < 1 || people > MOST_PEOPLE,
      email: !!form.email.trim() && !isValidEmail(form.email),
    };
    setErrors(wrong);
    const first = (Object.keys(wrong) as Key[]).find((k) => wrong[k]);
    if (first) return document.getElementById(`join-${first}`)?.focus();
    if (!HAS_SERVER) return openEmailApp();
    setState('sending');
    try {
      await sendToServer('event', { ...form, people, event: event.id, website, once: once.current });
      once.current = newOnce();
      setState('sent');
    } catch (error) {
      setState(error instanceof Error && error.message === CLOSED ? 'closed' : 'failed');
    }
  };

  if (state === 'email') return <EmailFallback href={mailto()} message={emailText()} onBack={() => setState('')} />;

  if (state === 'sent') {
    return (
      <FormResult
        title={f.sentTitle}
        text={
          <>
            <strong lang={title.lang} className="text-[#111418]">
              {title.text}
            </strong>
            {'. '}
            {f.sentBody}
          </>
        }
      >
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              setForm(EMPTY);
              setState('');
            }}
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{f.again}</span>
          </Button>
        </div>
      </FormResult>
    );
  }

  const field = (key: Key, extra: { type?: string; autoComplete?: string; inputMode?: 'tel' | 'email' | 'numeric'; placeholder?: string; maxLength: number }, required = true) => (
    <div>
      <label htmlFor={`join-${key}`} className="block text-sm font-semibold text-[#111418] mb-1.5">
        {f.fields[key]}
        {required && (
          <span className="text-[#CE272C]" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      <input
        id={`join-${key}`}
        type="text"
        aria-required={required}
        value={form[key]}
        onChange={(e) => update(key, e.target.value)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `join-${key}-error` : undefined}
        className={`${inputClass} ${errors[key] ? 'border-[#CE272C]' : 'border-[#E6E6E1]'}`}
        {...extra}
      />
      {errors[key] && (
        <p id={`join-${key}-error`} role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
          {errorText[key]}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="rounded-lg bg-white border border-[#E6E6E1] border-t-4 border-t-[#CE272C] p-6 sm:p-8 space-y-6 shadow-xs">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#CE272C]">{f.title}</p>
        <h2 lang={title.lang} className="mt-2 mb-3 text-xl sm:text-2xl font-bold text-[#111418] break-words">
          {title.text}
        </h2>
        <EventFacts event={event} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {field('name', { autoComplete: 'name', placeholder: contact.placeholders.name, maxLength: 120 })}
        {field('phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: contact.placeholders.phone, maxLength: 40 })}
        {field('city', { autoComplete: 'address-level2', placeholder: c.volunteer.form.cityPlaceholder, maxLength: 120 })}
        {field('people', { inputMode: 'numeric', maxLength: 3 })}
        {field('email', { type: 'email', autoComplete: 'email', inputMode: 'email', placeholder: contact.placeholders.email, maxLength: 160 }, false)}
      </div>

      <div>
        <label htmlFor="join-note" className="block text-sm font-semibold text-[#111418] mb-1.5">
          {f.fields.note}
        </label>
        <textarea id="join-note" rows={3} maxLength={1000} value={form.note} onChange={(e) => update('note', e.target.value)} className={`${inputClass} border-[#E6E6E1]`} />
      </div>

      {/* Spam trap for bots (hidden from people and screen readers) */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {(state === 'failed' || state === 'closed') && (
        <div role="alert" className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-md bg-[#FBEAEA] border border-[#CE272C]/30 p-3.5 text-sm text-[#111418]">
          <span className="flex items-start gap-2.5 flex-1">
            <AlertCircle className="w-4 h-4 mt-0.5 text-[#CE272C] shrink-0" aria-hidden="true" />
            <span>{state === 'closed' ? c.events.closed : c.volunteer.form.errorText}</span>
          </span>
          {state === 'failed' && (
            <Button variant="secondary" size="sm" onClick={openEmailApp}>
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>{contact.useEmailApp}</span>
            </Button>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
        <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto" disabled={state === 'sending'} aria-busy={state === 'sending'}>
          {state === 'sending' ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Send className="w-4 h-4" aria-hidden="true" />}
          <span>{state === 'sending' ? contact.sending : f.submit}</span>
        </Button>
        <p className="text-xs text-[#5E6470] leading-relaxed">
          {c.volunteer.form.privacyPrefix}{' '}
          <Link to="/privacy-policy" className="font-semibold text-[#586BB0] underline underline-offset-4">
            {contact.privacyLink}
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
