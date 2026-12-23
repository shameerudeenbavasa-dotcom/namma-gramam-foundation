import { Mail, MapPin, Phone } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { ORGANISATION_DATA } from '../data/organisation';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { ContactForm } from '../sections/ContactForm';
import { IdentityPhrase } from '../components/IdentityPhrase';

export function ContactPage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.contact);
  const ct = c.contact;

  return (
    <>
      <PageHeader eyebrow={ct.header.eyebrow} title={ct.header.title} lead={ct.header.lead}>
        <div className="space-y-2 max-w-2xl">
          {ct.intro.map((p) => (
            <p key={p} className="text-base text-[#5E6470] leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </PageHeader>

      <section className="py-14 sm:py-18 lg:py-22 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <Reveal className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
            <div className="rounded-lg bg-[#111418] text-[#FAFAF8] p-6 sm:p-7 space-y-6">
              <div>
                <h2 className="text-xl font-bold">{ct.infoTitle}</h2>
                <p className="mt-1 text-sm text-[#D9D9D4]">{c.brand.name}</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#586BB0] shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#B8C4EE]">{c.common.email}</p>
                  <a
                    href={`mailto:${ORGANISATION_DATA.contact.email}`}
                    className="mt-0.5 block text-sm sm:text-[15px] font-semibold break-all hover:underline underline-offset-4"
                  >
                    {ORGANISATION_DATA.contact.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#CE272C] shrink-0">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#B8C4EE]">{c.common.phone}</p>
                  {ORGANISATION_DATA.contact.phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/\s/g, '')}`}
                      className="block w-fit py-1 text-sm sm:text-[15px] font-semibold whitespace-nowrap hover:underline underline-offset-4"
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#CE272C] shrink-0">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#B8C4EE]">{c.common.registeredOffice}</p>
                  <address className="mt-0.5 not-italic text-sm sm:text-[15px] leading-relaxed text-[#EEF0F7]">
                    {ORGANISATION_DATA.contact.registeredOffice.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                </div>
              </div>
              <p className="pt-4 border-t border-white/15 text-base font-bold text-[#B8C4EE]">
                <IdentityPhrase />
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-8">
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
