import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { LinkButton } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { PendingNote } from '../components/PendingNote';
import { Reveal } from '../components/Reveal';
import { PARTNERS } from '../data/partners';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { contactLink } from '../i18n/routes';

export function PartnersPage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.partners);
  const p = c.partners;

  return (
    <>
      <PageHeader eyebrow={p.header.eyebrow} title={p.header.title} lead={p.header.lead} />

      <section className="py-14 sm:py-18 lg:py-22 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {PARTNERS.length ? (
            <ul className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {PARTNERS.map((partner, i) => (
                <li key={partner.name} className="flex">
                  <Reveal delay={(i % 4) * 0.05} className="flex w-full">
                    <article className="flex flex-col w-full rounded-lg bg-white border border-[#E6E6E1] p-6 text-center">
                      {partner.logo ? (
                        <img
                          src={`${import.meta.env.BASE_URL}assets/partners/${partner.logo}`}
                          alt=""
                          loading="lazy"
                          className="w-full h-28 object-contain mb-5"
                        />
                      ) : null}
                      <h2 lang="en" className="my-auto text-lg font-bold text-[#111418] leading-snug break-words">{partner.name}</h2>
                      {partner.url ? (
                        <a
                          href={partner.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${p.visit}: ${partner.name}`}
                          className="mt-3 inline-flex items-center justify-center gap-1.5 min-h-11 text-sm font-semibold text-[#586BB0] underline underline-offset-4"
                        >
                          {p.visit}
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </a>
                      ) : null}
                    </article>
                  </Reveal>
                </li>
              ))}
            </ul>
          ) : (
            <PendingNote>{p.emptyNote}</PendingNote>
          )}
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#586BB0] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal className="space-y-5">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold">{p.cta.title}</h2>
            <p className="text-base sm:text-lg text-white/85">{p.cta.text}</p>
            <LinkButton to={contactLink('partnership')} variant="light" size="lg">
              <span>{p.cta.button}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          </Reveal>
        </div>
      </section>
    </>
  );
}
