import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, Check, CheckCircle2, Copy, Info, Loader2, Mail, RotateCcw, Send } from 'lucide-react';
import { Button, ExternalLinkButton } from '../components/Button';
import { ORGANISATION_DATA } from '../data/organisation';
import { useLanguage } from '../i18n/LanguageContext';
import { buildMailtoHref, isValidEmail, isValidPhone } from '../utils/forms';

interface ContactFormState {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  /** Enquiry category id (language-independent). */
  enquiry: string;
  message: string;
}

type Errors = Partial<Record<keyof ContactFormState, string>>;

const EMPTY: ContactFormState = { name: '', email: '', phone: '', organisation: '', enquiry: '', message: '' };

const inputClass =
  'w-full min-h-[46px] px-3.5 py-2.5 rounded-md border bg-[#FFFFFF] text-sm sm:text-base text-[#1E2548] placeholder:text-[#4B5070]/55 focus:border-[#586BB0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#586BB0]/25 transition-colors';

export function ContactForm() {
  const { c } = useLanguage();
  const f = c.contact.form;
  const { search } = useLocation();

  const [form, setForm] = useState<ContactFormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<ContactFormState | null>(null);
  /** 'delivered' = sent straight to NGF's inbox; 'mailto' = handed to the visitor's email app. */
  const [sentVia, setSentVia] = useState<'delivered' | 'mailto'>('mailto');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const directDelivery = Boolean(ORGANISATION_DATA.contactFormRecipient);
  const [copied, setCopied] = useState(false);

  // Pre-fill from links such as /contact?intent=partnership
  useEffect(() => {
    const params = new URLSearchParams(search);
    const intentKey = params.get('intent') as keyof typeof c.contact.intents | null;
    const intent = intentKey ? c.contact.intents[intentKey] : undefined;
    if (intent) {
      setForm((prev) => ({ ...prev, enquiry: intent.enquiry, message: prev.message || intent.message }));
      setSent(null);
    }
    // Only react to the URL, not to language switches, so a visitor's typing is never overwritten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const categoryLabel = (id: string) => c.contact.categories.find((cat) => cat.id === id)?.label ?? id;
  /** The email to NGF always uses English category names so the inbox stays consistent. */
  const englishCategory = (id: string) => ENGLISH_CATEGORIES[id] ?? id;

  const update = (key: keyof ContactFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): Errors => {
    const next: Errors = {};
    if (!form.name.trim()) next.name = f.errors.name;
    if (!isValidEmail(form.email)) next.email = f.errors.email;
    if (!isValidPhone(form.phone)) next.phone = f.errors.phone;
    if (!form.enquiry) next.enquiry = f.errors.enquiry;
    if (form.message.trim().length < 10) next.message = f.errors.message;
    return next;
  };

  const mailtoFor = (data: ContactFormState) => {
    const L = f.emailLabels;
    return buildMailtoHref(`${f.emailSubjectPrefix} — ${englishCategory(data.enquiry)} (${data.name.trim()})`, [
      `${L.name}: ${data.name.trim()}`,
      `${L.email}: ${data.email.trim()}`,
      `${L.phone}: ${data.phone.trim()}`,
      `${L.organisation}: ${data.organisation.trim() || L.notProvided}`,
      `${L.enquiry}: ${englishCategory(data.enquiry)}`,
      '',
      `${L.message}:`,
      data.message.trim(),
    ]);
  };

  const openEmailApp = (data: ContactFormState) => {
    setSentVia('mailto');
    setSent(data);
    window.location.href = mailtoFor(data);
  };

  /** Delivers the message straight to the configured inbox through FormSubmit. */
  const deliver = async (data: ContactFormState, honeypot: string) => {
    setSending(true);
    setSendError(false);
    try {
      const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(ORGANISATION_DATA.contactFormRecipient)}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `${f.emailSubjectPrefix} — ${englishCategory(data.enquiry)} (${data.name.trim()})`,
          _replyto: data.email.trim(),
          _template: 'table',
          _captcha: 'false',
          _honey: honeypot,
          Name: data.name.trim(),
          Email: data.email.trim(),
          Phone: data.phone.trim(),
          Organisation: data.organisation.trim() || f.emailLabels.notProvided,
          'Enquiry Type': englishCategory(data.enquiry),
          Message: data.message.trim(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean | string };
      if (!res.ok || String(json.success) !== 'true') throw new Error('Delivery failed');
      setSentVia('delivered');
      setSent(data);
    } catch {
      setSendError(true);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const firstField = (Object.keys(found)[0] ?? 'name') as keyof ContactFormState;
      document.getElementById(`contact-${firstField}`)?.focus();
      return;
    }
    const data = { ...form };
    if (directDelivery) {
      const honeypot = (new FormData(e.currentTarget).get('_honey') as string | null) ?? '';
      void deliver(data, honeypot);
    } else {
      openEmailApp(data);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ORGANISATION_DATA.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable: the email address is still shown as a link.
    }
  };

  if (sent && sentVia === 'delivered') {
    return (
      <div
        role="status"
        className="rounded-lg bg-white border border-[#DFE2EE] border-t-4 border-t-[#586BB0] p-6 sm:p-8 space-y-5 shadow-xs"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-7 h-7 text-[#586BB0] shrink-0" aria-hidden="true" />
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#1E2548]">{f.deliveredTitle}</h3>
            <p className="mt-2 text-sm sm:text-base text-[#4B5070] leading-relaxed">
              {f.deliveredBody} <span className="font-semibold text-[#1E2548] break-all">{sent.email}</span>
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="md"
          onClick={() => {
            setSent(null);
            setForm(EMPTY);
          }}
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{f.newMessage}</span>
        </Button>
      </div>
    );
  }

  if (sent) {
    return (
      <div
        role="status"
        className="rounded-lg bg-white border border-[#DFE2EE] border-t-4 border-t-[#586BB0] p-6 sm:p-8 space-y-5 shadow-xs"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-7 h-7 text-[#586BB0] shrink-0" aria-hidden="true" />
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#1E2548]">{f.sentTitle}</h3>
            <p className="mt-2 text-sm sm:text-base text-[#4B5070] leading-relaxed">
              {f.sentBody}{' '}
              <a href={`mailto:${ORGANISATION_DATA.contact.email}`} className="font-semibold text-[#586BB0] underline underline-offset-4 break-all">
                {ORGANISATION_DATA.contact.email}
              </a>
            </p>
          </div>
        </div>

        <dl className="rounded-md bg-[#FFFFFF] border border-[#DFE2EE] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs font-bold uppercase text-[#4B5070]">{f.fields.name}</dt>
            <dd className="mt-0.5 font-semibold text-[#1E2548]">{sent.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase text-[#4B5070]">{f.fields.enquiry}</dt>
            <dd className="mt-0.5 font-semibold text-[#1E2548]">{categoryLabel(sent.enquiry)}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3">
          <ExternalLinkButton href={mailtoFor(sent)} variant="primary" size="md">
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>{f.openAgain}</span>
          </ExternalLinkButton>
          <Button variant="secondary" size="md" onClick={copyEmail}>
            {copied ? <Check className="w-4 h-4 text-[#586BB0]" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            <span>{copied ? f.copied : f.copyEmail}</span>
          </Button>
          <Button
            variant="ghost"
            size="md"
            onClick={() => {
              setSent(null);
              setForm(EMPTY);
            }}
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{f.newMessage}</span>
          </Button>
        </div>
      </div>
    );
  }

  const fieldError = (key: keyof ContactFormState) =>
    errors[key] ? (
      <p id={`contact-${key}-error`} role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
        {errors[key]}
      </p>
    ) : null;

  const describedBy = (key: keyof ContactFormState) => (errors[key] ? `contact-${key}-error` : undefined);
  const borderFor = (key: keyof ContactFormState) => (errors[key] ? 'border-[#CE272C]' : 'border-[#DFE2EE]');
  const required = <span className="text-[#CE272C]" aria-hidden="true"> *</span>;

  return (
    <form
      id="contact-form"
      onSubmit={handleSubmit}
      noValidate
      className="scroll-mt-28 rounded-lg bg-white border border-[#DFE2EE] p-6 sm:p-8 space-y-5 shadow-xs"
    >
      <h2 className="text-xl sm:text-2xl font-bold text-[#1E2548]">{f.title}</h2>

      {/* Enquiry type as selectable chips (logo blue when selected) */}
      <fieldset>
        <legend className="block text-sm font-semibold text-[#1E2548] mb-2">
          {f.fields.enquiry}
          {required}
        </legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-describedby={describedBy('enquiry')}>
          {c.contact.categories.map((cat, idx) => {
            const selected = form.enquiry === cat.id;
            return (
              <button
                key={cat.id}
                id={idx === 0 ? 'contact-enquiry' : undefined}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => update('enquiry', cat.id)}
                className={[
                  'px-3.5 py-2 rounded-full border text-sm font-semibold transition-colors cursor-pointer',
                  selected
                    ? 'bg-[#586BB0] border-[#586BB0] text-white shadow-xs'
                    : 'bg-[#FFFFFF] border-[#DFE2EE] text-[#1E2548] hover:border-[#586BB0] hover:text-[#586BB0]',
                ].join(' ')}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
        {fieldError('enquiry')}
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-semibold text-[#1E2548] mb-1.5">
            {f.fields.name}
            {required}
          </label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder={f.placeholders.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy('name')}
            className={`${inputClass} ${borderFor('name')}`}
          />
          {fieldError('name')}
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-sm font-semibold text-[#1E2548] mb-1.5">
            {f.fields.email}
            {required}
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder={f.placeholders.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('email')}
            className={`${inputClass} ${borderFor('email')}`}
          />
          {fieldError('email')}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="contact-phone" className="block text-sm font-semibold text-[#1E2548] mb-1.5">
            {f.fields.phone}
            {required}
          </label>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            placeholder={f.placeholders.phone}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy('phone')}
            className={`${inputClass} ${borderFor('phone')}`}
          />
          {fieldError('phone')}
        </div>
        <div>
          <label htmlFor="contact-organisation" className="block text-sm font-semibold text-[#1E2548] mb-1.5">
            {f.fields.organisation}
          </label>
          <input
            id="contact-organisation"
            type="text"
            autoComplete="organization"
            value={form.organisation}
            onChange={(e) => update('organisation', e.target.value)}
            placeholder={f.placeholders.organisation}
            className={`${inputClass} border-[#DFE2EE]`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-semibold text-[#1E2548] mb-1.5">
          {f.fields.message}
          {required}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={form.message}
          onChange={(e) => update('message', e.target.value)}
          placeholder={f.placeholders.message}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy('message')}
          className={`${inputClass} ${borderFor('message')}`}
        />
        {fieldError('message')}
      </div>

      {/* Spam trap for bots (hidden from people and screen readers) */}
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {!directDelivery && (
        <div className="flex items-start gap-2.5 rounded-md bg-[#EEF0F7] border border-[#586BB0]/25 p-3.5 text-xs sm:text-sm text-[#1E2548]">
          <Info className="w-4 h-4 mt-0.5 text-[#586BB0] shrink-0" aria-hidden="true" />
          <p>{f.howItWorks}</p>
        </div>
      )}

      {sendError && (
        <div role="alert" className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-md bg-[#FBEAEA] border border-[#CE272C]/30 p-3.5 text-sm text-[#1E2548]">
          <span className="flex items-start gap-2.5 flex-1">
            <AlertCircle className="w-4 h-4 mt-0.5 text-[#CE272C] shrink-0" aria-hidden="true" />
            <span>{f.errorText}</span>
          </span>
          <Button variant="secondary" size="sm" onClick={() => openEmailApp({ ...form })}>
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>{f.useEmailApp}</span>
          </Button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
        <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto" disabled={sending} aria-busy={sending}>
          {sending ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Send className="w-4 h-4" aria-hidden="true" />}
          <span>{sending ? f.sending : f.submit}</span>
        </Button>
        <p className="text-xs text-[#4B5070]">
          {f.privacyPrefix}{' '}
          <Link to="/privacy-policy" className="font-semibold text-[#586BB0] underline underline-offset-4">
            {f.privacyLink}
          </Link>
          .
        </p>
      </div>
    </form>
  );
}

const ENGLISH_CATEGORIES: Record<string, string> = {
  general: 'General Enquiry',
  volunteer: 'Volunteer Enquiry',
  partnership: 'Partnership Enquiry',
  collaboration: 'Programme Collaboration',
  other: 'Other',
};
