import { useEffect, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { Button, ExternalLinkButton } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { ORGANISATION_DATA } from '../data/organisation';
import { useLanguage } from '../i18n/LanguageContext';
import { buildMailtoHref, isValidEmail } from '../utils/forms';

interface ContactFormState {
  name: string;
  email: string;
  organisation: string;
  /** Category id (language-independent), e.g. 'partnership' */
  enquiryType: string;
  message: string;
  consent: boolean;
}

type ContactErrors = Partial<Record<keyof ContactFormState, string>>;

const INITIAL_CONTACT: ContactFormState = {
  name: '',
  email: '',
  organisation: '',
  enquiryType: '',
  message: '',
  consent: false,
};

export function ContactSection() {
  const { t } = useLanguage();
  const { search } = useLocation();

  const [form, setForm] = useState<ContactFormState>(INITIAL_CONTACT);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submittedData, setSubmittedData] = useState<ContactFormState | null>(null);
  const [copied, setCopied] = useState(false);

  // Support deep-link pre-selection (e.g., from Get Involved "Partnership Enquiry CTA")
  useEffect(() => {
    const params = new URLSearchParams(search);
    const enquiryParam = params.get('enquiry');
    if (enquiryParam && t.contact.categories.items.some((c) => c.id === enquiryParam)) {
      setForm((prev) => ({ ...prev, enquiryType: enquiryParam }));
    }
  }, [search, t.contact.categories.items]);

  const categoryLabel = (id: string) => t.contact.categories.items.find((c) => c.id === id)?.label ?? id;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ORGANISATION_DATA.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable; mailto link remains active
    }
  };

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (!form.name.trim()) next.name = t.contact.form.errors.nameRequired;
    if (!isValidEmail(form.email)) next.email = t.contact.form.errors.emailInvalid;
    if (!form.enquiryType) next.enquiryType = t.contact.form.errors.enquiryRequired;
    if (form.message.trim().length < 10) next.message = t.contact.form.errors.messageRequired;
    if (!form.consent) next.consent = t.contact.form.errors.consentRequired;

    return next;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmittedData({ ...form });
    }
  };

  const buildContactMailto = (data: ContactFormState) =>
    buildMailtoHref(`NGF Contact — ${categoryLabel(data.enquiryType)} (${data.name})`, [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Organisation: ${data.organisation || 'Not provided'}`,
      `Enquiry Type: ${categoryLabel(data.enquiryType)}`,
      '',
      'Message:',
      data.message,
    ]);

  return (
    <section id="contact" className="scroll-mt-20 py-16 sm:py-20 lg:py-24 bg-[#FAF8F3] border-t border-[#DDD7CB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl mb-10 sm:mb-12">
          <SectionHeading
            eyebrow={t.contact.eyebrow}
            title={t.contact.title}
            subtitle={t.contact.lead}
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Enquiry Categories + Pending Confirmation Contact Channels */}
          <Reveal className="lg:col-span-5 space-y-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#586BB0]">
                  {t.contact.categories.title}
                </h3>
                <span className="text-xs text-[#465853]">{t.contact.categories.hint}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {t.contact.categories.items.map((cat) => {
                  const selected = form.enquiryType === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, enquiryType: cat.id }));
                        setSubmittedData(null);
                      }}
                      className={[
                        'text-left p-3.5 rounded-md border transition-colors cursor-pointer',
                        selected
                          ? 'bg-[#243A35] text-[#F4F1E9] border-[#243A35]'
                          : 'bg-white text-[#243A35] border-[#DDD7CB] hover:border-[#586BB0]',
                      ].join(' ')}
                    >
                      <p className="text-sm font-bold">{cat.label}</p>
                      <p
                        className={[
                          'mt-0.5 text-xs leading-relaxed',
                          selected ? 'text-[#D6DDD9]' : 'text-[#465853]',
                        ].join(' ')}
                      >
                        {cat.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Email Card */}
            <div className="rounded-lg bg-white border border-[#DDD7CB] p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#586BB0]">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>{t.contact.details.emailTitle}</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#EEF0F7] text-[11px] font-semibold text-[#586BB0]">
                  {t.common.pendingConfirmationBadge}
                </span>
              </div>

              <a
                href={`mailto:${t.contact.details.emailValue}`}
                className="block text-sm sm:text-base font-bold text-[#243A35] hover:text-[#586BB0] break-words"
              >
                {t.contact.details.emailValue}
              </a>

              <p className="text-xs text-[#465853]">{t.contact.details.emailNote}</p>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-xs font-semibold text-[#243A35] hover:bg-[#EAECE6] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#586BB0]" aria-hidden="true" />
                    <span>{t.contact.details.copiedEmail}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.contact.details.copyEmail}</span>
                  </>
                )}
              </button>
            </div>

            {/* Phone Numbers + Location Placeholders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="rounded-lg bg-white border border-[#DDD7CB] p-5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#586BB0]">
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>{t.contact.details.phoneTitle}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#EEF0F7] text-[11px] font-semibold text-[#586BB0]">
                    {t.common.pendingConfirmationBadge}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-bold text-[#243A35] tabular-nums">
                  {t.contact.details.phoneValue}
                </p>
                <p className="text-xs text-[#465853]">{t.contact.details.phoneNote}</p>
              </div>

              <div className="rounded-lg bg-[#EEF0F7]/70 border-2 border-dashed border-[#586BB0]/40 p-5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#243A35]">
                    <MapPin className="w-4 h-4 text-[#586BB0]" aria-hidden="true" />
                    <span>{t.contact.details.officeTitle}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white border border-[#586BB0]/30 text-[11px] font-semibold text-[#586BB0]">
                    {t.contact.details.officeStatus}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#465853] leading-relaxed">
                  {t.contact.details.officePlaceholder}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Right Column: Validated Frontend Enquiry Form */}
          <Reveal delay={0.08} className="lg:col-span-7 space-y-5">
            <div className="flex items-start gap-3 rounded-lg bg-[#EEF0F7] border border-[#586BB0]/35 p-4 text-sm text-[#243A35]">
              <Info className="w-5 h-5 mt-0.5 text-[#586BB0] shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">{t.common.frontendNoticeTitle}</p>
                <p className="text-[#465853] mt-0.5 text-xs sm:text-sm">{t.common.frontendNoticeBody}</p>
              </div>
            </div>

            {submittedData ? (
              <div className="rounded-lg bg-white border border-[#DDD7CB] border-t-4 border-t-[#586BB0] p-6 sm:p-8 space-y-5 shadow-xs">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#586BB0] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-xl font-bold text-[#243A35]">{t.contact.form.submittedTitle}</h3>
                    <p className="mt-1.5 text-sm sm:text-base text-[#465853]">{t.contact.form.submittedBody}</p>
                  </div>
                </div>

                <dl className="rounded-md bg-[#FAF8F3] border border-[#DDD7CB] p-4 space-y-2.5 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-xs font-bold uppercase text-[#465853]">{t.contact.form.fields.name}</dt>
                    <dd className="font-semibold text-[#243A35]">{submittedData.name}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-xs font-bold uppercase text-[#465853]">{t.contact.form.fields.email}</dt>
                    <dd className="font-semibold text-[#243A35] break-all">{submittedData.email}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-xs font-bold uppercase text-[#465853]">{t.contact.form.fields.enquiryType}</dt>
                    <dd className="font-semibold text-[#243A35]">{categoryLabel(submittedData.enquiryType)}</dd>
                  </div>
                </dl>

                <div className="flex flex-col sm:flex-row gap-3">
                  <ExternalLinkButton href={buildContactMailto(submittedData)} variant="primary" size="md">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>{t.common.openMailClient}</span>
                  </ExternalLinkButton>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => {
                      setSubmittedData(null);
                      setForm(INITIAL_CONTACT);
                    }}
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>{t.common.resetForm}</span>
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-lg bg-white border border-[#DDD7CB] p-6 sm:p-8 space-y-5 shadow-xs"
              >
                <div>
                  <h3 className="text-xl font-bold text-[#243A35]">{t.contact.form.title}</h3>
                  <p className="mt-1 text-sm text-[#465853]">{t.contact.form.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="home-contact-name" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                      {t.contact.form.fields.name} <span className="text-[#CE272C]">*</span>
                    </label>
                    <input
                      id="home-contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder={t.contact.form.fields.namePlaceholder}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'home-contact-name-error' : undefined}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] placeholder:text-[#465853]/60 focus:border-[#586BB0] focus:bg-white transition-colors"
                    />
                    {errors.name && (
                      <p id="home-contact-name-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="home-contact-email" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                      {t.contact.form.fields.email} <span className="text-[#CE272C]">*</span>
                    </label>
                    <input
                      id="home-contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder={t.contact.form.fields.emailPlaceholder}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'home-contact-email-error' : undefined}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] placeholder:text-[#465853]/60 focus:border-[#586BB0] focus:bg-white transition-colors"
                    />
                    {errors.email && (
                      <p id="home-contact-email-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="home-contact-org" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                      {t.contact.form.fields.organisation}
                    </label>
                    <input
                      id="home-contact-org"
                      type="text"
                      value={form.organisation}
                      onChange={(e) => setForm({ ...form, organisation: e.target.value })}
                      placeholder={t.contact.form.fields.organisationPlaceholder}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] placeholder:text-[#465853]/60 focus:border-[#586BB0] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="home-contact-type" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                      {t.contact.form.fields.enquiryType} <span className="text-[#CE272C]">*</span>
                    </label>
                    <select
                      id="home-contact-type"
                      value={form.enquiryType}
                      onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
                      aria-invalid={Boolean(errors.enquiryType)}
                      aria-describedby={errors.enquiryType ? 'home-contact-type-error' : undefined}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] focus:border-[#586BB0] focus:bg-white transition-colors"
                    >
                      <option value="">{t.contact.form.fields.selectPlaceholder}</option>
                      {t.contact.categories.items.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                    {errors.enquiryType && (
                      <p id="home-contact-type-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                        {errors.enquiryType}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="home-contact-message" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                    {t.contact.form.fields.message} <span className="text-[#CE272C]">*</span>
                  </label>
                  <textarea
                    id="home-contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={t.contact.form.fields.messagePlaceholder}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'home-contact-message-error' : undefined}
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] placeholder:text-[#465853]/60 focus:border-[#586BB0] focus:bg-white transition-colors"
                  />
                  {errors.message && (
                    <p id="home-contact-message-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? 'home-contact-consent-error' : undefined}
                      className="mt-1 w-4 h-4 rounded border-[#DDD7CB] text-[#586BB0] accent-[#586BB0]"
                    />
                    <span className="text-xs sm:text-sm text-[#465853] leading-relaxed">
                      {t.common.privacyConsent}
                    </span>
                  </label>
                  {errors.consent && (
                    <p id="home-contact-consent-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                      {errors.consent}
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
                    <span>{t.contact.form.submit}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
