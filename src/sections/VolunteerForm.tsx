import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Mail, RotateCcw, Send } from 'lucide-react';
import { Button } from '../components/Button';
import { ORGANISATION_DATA } from '../data/organisation';
import { en } from '../i18n/content.en';
import { useLanguage } from '../i18n/LanguageContext';
import { buildMailtoHref, chipClass, HAS_SERVER, inputClass, isValidEmail, isValidPhone, sendToServer } from '../utils/forms';

/** Areas and modes are kept by position, so they stay chosen when the visitor switches language. */
const EMPTY = { name: '', phone: '', email: '', city: '', status: '', statusOther: '', interests: [] as number[], mode: -1, why: '' };
type Form = typeof EMPTY;
type Key = keyof Form;
type TextKey = 'name' | 'phone' | 'email' | 'city' | 'statusOther' | 'why';

/** The form is long, so the short thank-you box would otherwise be above the visible part of the page. */
const showThanks = (box: HTMLDivElement | null) => box?.scrollIntoView({ block: 'center' });

export function VolunteerForm() {
  const { c } = useLanguage();
  const f = c.volunteer.form;
  const contact = c.contact.form;
  const { interestAreas, modes } = c.change.volunteer;

  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Key, boolean>>>({});
  const [state, setState] = useState<'' | 'sending' | 'sent' | 'failed' | 'email'>('');

  const errorText: Partial<Record<Key, string>> = { name: contact.errors.name, phone: contact.errors.phone, email: contact.errors.email, ...f.errors };

  const update = <K extends Key>(key: K, value: Form[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: false }));
  };

  const toggleInterest = (i: number) => {
    setForm((prev) => ({ ...prev, interests: prev.interests.includes(i) ? prev.interests.filter((x) => x !== i) : [...prev.interests, i].sort((a, b) => a - b) }));
    setErrors((prev) => ({ ...prev, interests: false }));
  };

  /** NGF always receives the areas and modes in English, so the list stays consistent. */
  const answers = () => ({
    ...form,
    interests: form.interests.map((i) => en.change.volunteer.interestAreas[i] ?? interestAreas[i]),
    mode: en.change.volunteer.modes[form.mode] ?? modes[form.mode],
  });

  const openEmailApp = () => {
    const a = answers();
    const q = en.volunteer.form.fields;
    const status = a.status === 'other' ? a.statusOther : en.volunteer.form.statuses.find((s) => s.id === a.status)?.label;
    setState('email');
    window.location.href = buildMailtoHref(`NGF Website — Volunteer Registration (${a.name.trim()})`, [
      `${q.name}: ${a.name.trim()}`,
      `${q.phone}: ${a.phone.trim()}`,
      `${q.email}: ${a.email.trim()}`,
      `${q.city}: ${a.city.trim()}`,
      `${q.status}: ${status}`,
      `${q.interests}: ${a.interests.join(', ')}`,
      `${q.mode}: ${a.mode}`,
      `${q.why}: ${a.why.trim()}`,
    ]);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const website = String(new FormData(e.currentTarget).get('website') ?? '');
    const wrong: Partial<Record<Key, boolean>> = {
      name: !form.name.trim(),
      phone: !isValidPhone(form.phone),
      email: !isValidEmail(form.email),
      city: !form.city.trim(),
      status: !form.status,
      statusOther: form.status === 'other' && !form.statusOther.trim(),
      interests: form.interests.length === 0,
      mode: form.mode < 0,
    };
    setErrors(wrong);
    const first = (Object.keys(wrong) as Key[]).find((k) => wrong[k]);
    if (first) return document.getElementById(`volunteer-${first}`)?.focus();
    if (!HAS_SERVER) return openEmailApp();
    setState('sending');
    try {
      await sendToServer('volunteer', { ...answers(), website });
      setState('sent');
    } catch {
      setState('failed');
    }
  };

  if (state === 'sent' || state === 'email') {
    const byEmail = state === 'email';
    return (
      <div ref={showThanks} role="status" className="scroll-mt-28 rounded-lg bg-white border border-[#E6E6E1] border-t-4 border-t-[#586BB0] p-6 sm:p-8 space-y-5 shadow-xs">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-7 h-7 text-[#586BB0] shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#111418]">{byEmail ? contact.sentTitle : f.sentTitle}</h2>
            <p className="mt-2 text-sm sm:text-base text-[#5E6470] leading-relaxed">
              {byEmail ? (
                <>
                  {contact.sentBody}{' '}
                  <a href={buildMailtoHref('', [])} className="font-semibold text-[#586BB0] underline underline-offset-4 break-all">
                    {ORGANISATION_DATA.contact.email}
                  </a>
                </>
              ) : (
                f.sentBody
              )}
            </p>
          </div>
        </div>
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
    );
  }

  const describedBy = (key: Key) => (errors[key] ? `volunteer-${key}-error` : undefined);
  const fieldError = (key: Key) =>
    errors[key] ? (
      <p id={`volunteer-${key}-error`} role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
        {errorText[key]}
      </p>
    ) : null;
  const required = (
    <span className="text-[#CE272C]" aria-hidden="true">
      {' '}
      *
    </span>
  );

  const field = (key: TextKey, extra: { type?: string; autoComplete?: string; inputMode?: 'tel' | 'email'; placeholder?: string }) => (
    <div>
      <label htmlFor={`volunteer-${key}`} className="block text-sm font-semibold text-[#111418] mb-1.5">
        {f.fields[key]}
        {required}
      </label>
      <input
        id={`volunteer-${key}`}
        type="text"
        maxLength={key === 'email' ? 160 : key === 'phone' ? 40 : 120}
        aria-required="true"
        value={form[key]}
        onChange={(e) => update(key, e.target.value)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={describedBy(key)}
        className={`${inputClass} ${errors[key] ? 'border-[#CE272C]' : 'border-[#E6E6E1]'}`}
        {...extra}
      />
      {fieldError(key)}
    </div>
  );

  /** Choices as buttons. The first one takes the focus when an answer is missing. */
  const choices = (key: 'status' | 'interests' | 'mode', options: { label: string; selected: boolean; choose: () => void }[], hint?: ReactNode) => (
    <fieldset>
      <legend className="block text-sm font-semibold text-[#111418] mb-2">
        {f.fields[key]}
        {required}
        {hint}
      </legend>
      <div className="flex flex-wrap gap-2" role={key === 'interests' ? 'group' : 'radiogroup'} aria-label={f.fields[key]} aria-describedby={describedBy(key)}>
        {options.map((o, i) => (
          <button
            key={o.label}
            id={i === 0 ? `volunteer-${key}` : undefined}
            type="button"
            role={key === 'interests' ? 'checkbox' : 'radio'}
            aria-checked={o.selected}
            onClick={o.choose}
            className={`${chipClass(o.selected)} text-left`}
          >
            {o.label}
          </button>
        ))}
      </div>
      {fieldError(key)}
    </fieldset>
  );

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="rounded-lg bg-white border border-[#E6E6E1] p-6 sm:p-8 space-y-6 shadow-xs">
      <h2 className="text-xl sm:text-2xl font-bold text-[#111418]">{f.title}</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {field('name', { autoComplete: 'name', placeholder: contact.placeholders.name })}
        {field('phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: contact.placeholders.phone })}
        {field('email', { type: 'email', autoComplete: 'email', inputMode: 'email', placeholder: contact.placeholders.email })}
        {field('city', { autoComplete: 'address-level2', placeholder: f.cityPlaceholder })}
      </div>

      {choices(
        'status',
        f.statuses.map((s) => ({ label: s.label, selected: form.status === s.id, choose: () => update('status', s.id) })),
      )}
      {form.status === 'other' && field('statusOther', {})}

      {choices(
        'interests',
        interestAreas.map((label, i) => ({
          label,
          selected: form.interests.includes(i),
          choose: () => toggleInterest(i),
        })),
        <span className="block mt-0.5 font-normal text-[#5E6470]">{f.fields.interestsHint}</span>,
      )}
      {choices(
        'mode',
        modes.map((label, i) => ({ label, selected: form.mode === i, choose: () => update('mode', i) })),
      )}

      <div>
        <label htmlFor="volunteer-why" className="block text-sm font-semibold text-[#111418] mb-1.5">
          {f.fields.why}
        </label>
        <textarea id="volunteer-why" rows={4} maxLength={3000} value={form.why} onChange={(e) => update('why', e.target.value)} className={`${inputClass} border-[#E6E6E1]`} />
      </div>

      {/* Spam trap for bots (hidden from people and screen readers) */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {state === 'failed' && (
        <div role="alert" className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-md bg-[#FBEAEA] border border-[#CE272C]/30 p-3.5 text-sm text-[#111418]">
          <span className="flex items-start gap-2.5 flex-1">
            <AlertCircle className="w-4 h-4 mt-0.5 text-[#CE272C] shrink-0" aria-hidden="true" />
            <span>{f.errorText}</span>
          </span>
          <Button variant="secondary" size="sm" onClick={openEmailApp}>
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>{contact.useEmailApp}</span>
          </Button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
        <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto" disabled={state === 'sending'} aria-busy={state === 'sending'}>
          {state === 'sending' ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Send className="w-4 h-4" aria-hidden="true" />}
          <span>{state === 'sending' ? contact.sending : f.submit}</span>
        </Button>
        <p className="text-xs text-[#5E6470] leading-relaxed">
          {f.privacyPrefix}{' '}
          <Link to="/privacy-policy" className="font-semibold text-[#586BB0] underline underline-offset-4">
            {contact.privacyLink}
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
