import { BarChart3, Building, Clock3, FileText, Landmark, Users } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { PendingNote } from '../components/PendingNote';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';

export function ImpactPage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.impact);
  const im = c.impact;

  return (
    <>
      <PageHeader eyebrow={im.header.eyebrow} title={im.header.title} lead={im.header.lead}>
        <p className="text-base text-[#5E6470] leading-relaxed max-w-2xl">{im.intro}</p>
      </PageHeader>

      {/* 7.1 Organisation details */}
      <section className="py-14 sm:py-18 lg:py-22 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <Reveal className="lg:col-span-4">
            <SectionHeading eyebrow="01" title={im.details.title} accentColor="red" />
          </Reveal>
          <Reveal delay={0.06} className="lg:col-span-8 space-y-5">
            <dl className="rounded-lg bg-white border border-[#E6E6E1] divide-y divide-[#E6E6E1] overflow-hidden">
              {im.details.rows.map(([label, value]) => (
                <div key={label} className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-5 sm:px-6 py-4">
                  <dt className="text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-[#586BB0]">{label}</dt>
                  <dd className="sm:col-span-2 text-[15px] sm:text-base font-semibold text-[#111418]">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex items-start gap-3 rounded-lg bg-[#FBEAEA]/70 border border-[#CE272C]/25 p-5">
              <Clock3 className="w-5 h-5 mt-0.5 text-[#CE272C] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#CE272C]">{im.details.statusLabel}</p>
                <p className="mt-1 text-sm sm:text-[15px] text-[#111418] leading-relaxed">{im.details.statusNote}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7.2 Governance */}
      <section className="py-14 sm:py-18 bg-[#FFFFFF] border-y border-[#E6E6E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <Reveal className="lg:col-span-4">
            <SectionHeading eyebrow="02" title={im.governance.title} />
          </Reveal>
          <Reveal delay={0.06} className="lg:col-span-8 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#586BB0]">{im.governance.boardLabel}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {c.about.leadership.people.map((p) => (
                <li key={p.name} className="rounded-lg bg-white border border-[#E6E6E1] border-t-4 border-t-[#586BB0] p-5">
                  <Landmark className="w-5 h-5 text-[#586BB0]" aria-hidden="true" />
                  <p className="mt-3 text-base font-bold text-[#111418] leading-snug">{p.name}</p>
                  <p className="mt-1 text-sm font-semibold text-[#CE272C]">{p.role}</p>
                </li>
              ))}
            </ul>
            <PendingNote>{im.governance.note}</PendingNote>
          </Reveal>
        </div>
      </section>

      {/* 7.3 Reports & 7.4 Programme updates */}
      <section className="py-14 sm:py-18 lg:py-22 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {[
            { block: im.reports, icon: FileText, num: '03' },
            { block: im.updates, icon: BarChart3, num: '04' },
          ].map(({ block, icon: Icon, num }, idx) => (
            <Reveal key={num} delay={idx * 0.06} className="flex">
              <article className="w-full rounded-lg bg-white border border-[#E6E6E1] p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#586BB0] text-white">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tabular-nums text-[#CE272C]">{num}</span>
                </div>
                <h2 className="mt-4 text-xl sm:text-2xl font-bold text-[#111418]">{block.title}</h2>
                <ul className="mt-5 divide-y divide-[#E6E6E1] border-y border-[#E6E6E1]">
                  {block.items.map((item) => (
                    <li key={item} className="flex items-center justify-between gap-3 py-3">
                      <span className="flex items-center gap-2.5 text-sm font-medium text-[#111418]">
                        {idx === 0 ? (
                          <FileText className="w-4 h-4 text-[#5E6470]" aria-hidden="true" />
                        ) : (
                          <Users className="w-4 h-4 text-[#5E6470]" aria-hidden="true" />
                        )}
                        {item}
                      </span>
                      <span className="px-2 py-0.5 rounded text-center bg-[#EEF0F7] text-[11px] font-semibold text-[#586BB0]">
                        {c.common.pendingBadge}
                      </span>
                    </li>
                  ))}
                </ul>
                <PendingNote className="mt-5">{block.note}</PendingNote>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-10 bg-[#111418] text-[#D9D9D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-3 text-sm">
          <Building className="w-5 h-5 text-[#B8C4EE] shrink-0" aria-hidden="true" />
          <p>{c.brand.name} · {c.brand.tagline}</p>
        </div>
      </section>
    </>
  );
}
