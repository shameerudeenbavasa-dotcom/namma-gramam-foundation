import { PageHeader } from '../components/PageHeader';
import { PendingNote } from '../components/PendingNote';
import { Reveal } from '../components/Reveal';
import { ORGANISATION_DATA } from '../data/organisation';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';

/** Privacy Policy and Terms & Conditions share one layout. */
export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const { c } = useLanguage();
  const page = c[kind];
  usePageTitle(c.pageTitles[kind]);

  return (
    <>
      <PageHeader eyebrow={page.header.eyebrow} title={page.header.title} lead={page.header.lead} />
      <section className="py-14 sm:py-18 bg-[#FAFAF8]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {page.draftNote && <PendingNote>{page.draftNote}</PendingNote>}
          {page.sections.map((s, idx) => (
            <Reveal key={s.heading} delay={Math.min(idx * 0.03, 0.12)}>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111418] flex items-baseline gap-3">
                <span className="shrink-0 text-sm font-extrabold tabular-nums text-[#CE272C]">{String(idx + 1).padStart(2, '0')}</span>
                {s.heading}
              </h2>
              <div className="mt-3 space-y-3 text-[15px] sm:text-base text-[#5E6470] leading-relaxed">
                {s.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Reveal>
          ))}
          <p className="pt-6 border-t border-[#E6E6E1] text-sm sm:text-base text-[#111418]">
            {page.contactLine}{' '}
            <a href={`mailto:${ORGANISATION_DATA.contact.email}`} className="font-semibold text-[#586BB0] underline underline-offset-4 break-all">
              {ORGANISATION_DATA.contact.email}
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
