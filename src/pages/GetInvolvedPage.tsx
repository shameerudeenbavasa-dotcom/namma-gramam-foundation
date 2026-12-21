import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Handshake, Info, Mail, RotateCcw } from 'lucide-react';
import { Button, ExternalLinkButton, LinkButton } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { buildMailtoHref, isValidEmail } from '../utils/forms';

interface VolunteerFormState {
  name: string;
  email: string;
  phone: string;
  /** Opportunity track id (language-independent) */
  areaOfInterest: string;
  skills: string;
  /** Index into availabilityOptions, as a string ('' = not specified) */
  availability: string;
  motivation: string;
  consent: boolean;
}

type VolunteerErrors = Partial<Record<keyof VolunteerFormState, string>>;

const INITIAL_FORM: VolunteerFormState = {
  name: '',
  email: '',
  phone: '',
  areaOfInterest: '',
  skills: '',
  availability: '',
  motivation: '',
  consent: false,
};

export function GetInvolvedPage() {
  const { t } = useLanguage();
  usePageTitle(t.meta.pageTitles.getInvolved);

  const [form, setForm] = useState<VolunteerFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<VolunteerErrors>({});
  const [submittedData, setSubmittedData] = useState<VolunteerFormState | null>(null);

  const validate = (): VolunteerErrors => {
    const next: VolunteerErrors = {};
    if (!form.name.trim()) next.name = t.getInvolved.form.errors.nameRequired;
    if (!isValidEmail(form.email)) next.email = t.getInvolved.form.errors.emailInvalid;
    if (!form.areaOfInterest) next.areaOfInterest = t.getInvolved.form.errors.interestRequired;
    if (form.motivation.trim().length < 10) next.motivation = t.getInvolved.form.errors.motivationRequired;
    if (!form.consent) next.consent = t.getInvolved.form.errors.consentRequired;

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

  const interestLabel = (id: string) =>
    t.getInvolved.opportunities.tracks.find((track) => track.id === id)?.title ?? id;
  const availabilityLabel = (index: string) =>
    index === '' ? '' : (t.getInvolved.form.fields.availabilityOptions[Number(index)] ?? '');

  const buildVolunteerMailto = (data: VolunteerFormState) =>
    buildMailtoHref(`NGF Volunteer Interest — ${interestLabel(data.areaOfInterest)} (${data.name})`, [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || 'Not provided'}`,
      `Area of Interest: ${interestLabel(data.areaOfInterest)}`,
      `Availability: ${availabilityLabel(data.availability) || 'Not specified'}`,
      `Skills / Experience: ${data.skills || 'Not provided'}`,
      '',
      'Motivation:',
      data.motivation,
    ]);

  return (
    <>
      <PageHeader
        eyebrow={t.getInvolved.header.eyebrow}
        title={t.getInvolved.header.title}
        lead={t.getInvolved.header.lead}
      />

      {/* Five Opportunities for Participation */}
      <section className="py-14 sm:py-18 lg:py-22 bg-[#F4F1E9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading
              eyebrow={t.getInvolved.opportunities.eyebrow}
              title={t.getInvolved.opportunities.title}
              subtitle={t.getInvolved.opportunities.subtitle}
            />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
            {t.getInvolved.opportunities.tracks.map((track, idx) => {
              const spanClass = idx < 2 ? 'lg:col-span-3' : 'lg:col-span-2';
              return (
                <Reveal key={track.id} delay={idx * 0.04} className={`${spanClass} flex`}>
                  <article className="flex flex-col justify-between w-full rounded-lg bg-white border border-[#DDD7CB] p-6 sm:p-7 hover:border-[#586BB0]/60 transition-colors">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#586BB0] mb-2">
                        {track.subtitle}
                      </p>
                      <h3 className="text-xl font-bold text-[#243A35]">{track.title}</h3>
                      <p className="mt-2.5 text-sm sm:text-[15px] text-[#465853] leading-relaxed">
                        {track.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#DDD7CB]/80 text-xs text-[#243A35]">
                      <span className="font-bold uppercase tracking-wider text-[#586BB0] mr-1.5">
                        {t.getInvolved.opportunities.suitableLabel}:
                      </span>
                      <span>{track.suitableFor}</span>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Separate Partnership Enquiry CTA */}
      <section className="py-12 sm:py-16 bg-[#243A35] text-[#F4F1E9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#B8C4EE]">
                <Handshake className="w-4 h-4 text-[#CE272C]" aria-hidden="true" />
                <span>{t.getInvolved.partnershipCta.eyebrow}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold">{t.getInvolved.partnershipCta.title}</h2>
              <p className="text-base text-[#D6DDD9] leading-relaxed">{t.getInvolved.partnershipCta.body}</p>
              <p className="text-xs sm:text-[13px] text-[#B8C4EE] pt-1">{t.getInvolved.partnershipCta.note}</p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <LinkButton to="/?enquiry=partnership#contact" variant="light" size="lg" className="w-full sm:w-auto">
                <span>{t.getInvolved.partnershipCta.button}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Volunteer Interest Form */}
      <section className="py-14 sm:py-18 lg:py-22 bg-[#FAF8F3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-8">
            <SectionHeading
              eyebrow={t.getInvolved.form.eyebrow}
              title={t.getInvolved.form.title}
              subtitle={t.getInvolved.form.subtitle}
            />
          </Reveal>

          <div className="mb-7 flex items-start gap-3 rounded-lg bg-[#EEF0F7] border border-[#586BB0]/35 p-4 sm:p-5 text-sm text-[#243A35]">
            <Info className="w-5 h-5 mt-0.5 text-[#586BB0] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">{t.common.frontendNoticeTitle}</p>
              <p className="text-[#465853] mt-0.5">{t.common.frontendNoticeBody}</p>
            </div>
          </div>

          {submittedData ? (
            <div className="rounded-lg bg-white border border-[#DDD7CB] border-t-4 border-t-[#586BB0] p-6 sm:p-8 space-y-5 shadow-xs">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#586BB0] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-xl font-bold text-[#243A35]">
                    {t.getInvolved.form.submittedTitle}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base text-[#465853]">
                    {t.getInvolved.form.submittedBody}
                  </p>
                </div>
              </div>

              <dl className="rounded-md bg-[#FAF8F3] border border-[#DDD7CB] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs font-bold uppercase text-[#465853]">{t.getInvolved.form.fields.name}</dt>
                  <dd className="mt-0.5 font-semibold text-[#243A35]">{submittedData.name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase text-[#465853]">{t.getInvolved.form.fields.email}</dt>
                  <dd className="mt-0.5 font-semibold text-[#243A35] break-all">{submittedData.email}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase text-[#465853]">{t.getInvolved.form.fields.areaOfInterest}</dt>
                  <dd className="mt-0.5 font-semibold text-[#243A35]">{interestLabel(submittedData.areaOfInterest)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase text-[#465853]">{t.getInvolved.form.fields.availability}</dt>
                  <dd className="mt-0.5 font-semibold text-[#243A35]">{availabilityLabel(submittedData.availability) || '—'}</dd>
                </div>
              </dl>

              <div className="flex flex-col sm:flex-row gap-3">
                <ExternalLinkButton href={buildVolunteerMailto(submittedData)} variant="primary" size="md">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>{t.common.openMailClient}</span>
                </ExternalLinkButton>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setSubmittedData(null);
                    setForm(INITIAL_FORM);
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
              className="rounded-lg bg-white border border-[#DDD7CB] p-6 sm:p-8 lg:p-10 space-y-6 shadow-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="vol-name" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                    {t.getInvolved.form.fields.name} <span className="text-[#CE272C]">*</span>
                  </label>
                  <input
                    id="vol-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={t.getInvolved.form.fields.namePlaceholder}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'vol-name-error' : undefined}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] placeholder:text-[#465853]/60 focus:border-[#586BB0] focus:bg-white transition-colors"
                  />
                  {errors.name && (
                    <p id="vol-name-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="vol-email" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                    {t.getInvolved.form.fields.email} <span className="text-[#CE272C]">*</span>
                  </label>
                  <input
                    id="vol-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder={t.getInvolved.form.fields.emailPlaceholder}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'vol-email-error' : undefined}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] placeholder:text-[#465853]/60 focus:border-[#586BB0] focus:bg-white transition-colors"
                  />
                  {errors.email && (
                    <p id="vol-email-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="vol-phone" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                    {t.getInvolved.form.fields.phone}
                  </label>
                  <input
                    id="vol-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder={t.getInvolved.form.fields.phonePlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] placeholder:text-[#465853]/60 focus:border-[#586BB0] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="vol-interest" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                    {t.getInvolved.form.fields.areaOfInterest} <span className="text-[#CE272C]">*</span>
                  </label>
                  <select
                    id="vol-interest"
                    value={form.areaOfInterest}
                    onChange={(e) => setForm({ ...form, areaOfInterest: e.target.value })}
                    aria-invalid={Boolean(errors.areaOfInterest)}
                    aria-describedby={errors.areaOfInterest ? 'vol-interest-error' : undefined}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] focus:border-[#586BB0] focus:bg-white transition-colors"
                  >
                    <option value="">{t.getInvolved.form.fields.selectPlaceholder}</option>
                    {t.getInvolved.opportunities.tracks.map((track) => (
                      <option key={track.id} value={track.id}>
                        {track.title}
                      </option>
                    ))}
                  </select>
                  {errors.areaOfInterest && (
                    <p id="vol-interest-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                      {errors.areaOfInterest}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="vol-skills" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                    {t.getInvolved.form.fields.skills}
                  </label>
                  <input
                    id="vol-skills"
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder={t.getInvolved.form.fields.skillsPlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] placeholder:text-[#465853]/60 focus:border-[#586BB0] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="vol-availability" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                    {t.getInvolved.form.fields.availability}
                  </label>
                  <select
                    id="vol-availability"
                    value={form.availability}
                    onChange={(e) => setForm({ ...form, availability: e.target.value })}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] focus:border-[#586BB0] focus:bg-white transition-colors"
                  >
                    <option value="">{t.getInvolved.form.fields.availabilityPlaceholder}</option>
                    {t.getInvolved.form.fields.availabilityOptions.map((opt, idx) => (
                      <option key={opt} value={String(idx)}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="vol-motivation" className="block text-sm font-semibold text-[#243A35] mb-1.5">
                  {t.getInvolved.form.fields.motivation} <span className="text-[#CE272C]">*</span>
                </label>
                <textarea
                  id="vol-motivation"
                  rows={4}
                  value={form.motivation}
                  onChange={(e) => setForm({ ...form, motivation: e.target.value })}
                  placeholder={t.getInvolved.form.fields.motivationPlaceholder}
                  aria-invalid={Boolean(errors.motivation)}
                  aria-describedby={errors.motivation ? 'vol-motivation-error' : undefined}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#DDD7CB] bg-[#FAF8F3] text-sm sm:text-base text-[#243A35] placeholder:text-[#465853]/60 focus:border-[#586BB0] focus:bg-white transition-colors"
                />
                {errors.motivation && (
                  <p id="vol-motivation-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                    {errors.motivation}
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
                    aria-describedby={errors.consent ? 'vol-consent-error' : undefined}
                    className="mt-1 w-4 h-4 rounded border-[#DDD7CB] text-[#586BB0] accent-[#586BB0]"
                  />
                  <span className="text-xs sm:text-sm text-[#465853] leading-relaxed">
                    {t.common.privacyConsent}
                  </span>
                </label>
                {errors.consent && (
                  <p id="vol-consent-error" role="alert" className="mt-1.5 text-xs font-medium text-[#CE272C]">
                    {errors.consent}
                  </p>
                )}
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
                  <span>{t.getInvolved.form.submit}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
