import { ArrowRight, Ear, Lightbulb, Network, RefreshCcw, Search, Users } from 'lucide-react';
import { LinkButton } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { ApproachSteps } from '../sections/ApproachSteps';

const ICONS = [Ear, Search, Lightbulb, Network, Users, RefreshCcw];

export function ApproachPage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.approach);
  const ap = c.approach;

  return (
    <>
      <PageHeader eyebrow={ap.header.eyebrow} title={ap.header.title} lead={ap.header.lead}>
        <div className="space-y-3 max-w-2xl">
          {ap.paragraphs.map((p) => (
            <p key={p} className="text-base text-[#465853] leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </PageHeader>

      {/* Interactive six-step journey */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[#F4F1E9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 sm:mb-14">
            <SectionHeading eyebrow={ap.header.eyebrow} title={ap.stepsTitle} />
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#586BB0] shrink-0">{ap.stepsHint}</p>
          </Reveal>
          <ApproachSteps />
        </div>
      </section>

      {/* All six steps at a glance */}
      <section className="py-16 sm:py-20 bg-[#FAF8F3] border-y border-[#DDD7CB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10">
            <SectionHeading eyebrow={ap.stepsTitle} title={ap.overviewTitle} accentColor="red" />
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ap.steps.map((s, idx) => {
              const Icon = ICONS[idx];
              return (
                <Reveal key={s.number} delay={idx * 0.04} className="flex">
                  <article className="relative w-full overflow-hidden rounded-lg bg-white border border-[#DDD7CB] p-6 sm:p-7 hover:border-[#586BB0]/60 hover:shadow-md transition-all">
                    <span
                      className="pointer-events-none select-none absolute right-3 top-1 text-7xl font-extrabold tabular-nums text-[#586BB0]/[0.08]"
                      aria-hidden="true"
                    >
                      {s.number}
                    </span>
                    <span className="relative inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#586BB0] text-white">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <p className="relative mt-4 text-xs font-bold uppercase tracking-[0.14em] text-[#CE272C]">
                      {c.common.step} {s.number}
                    </p>
                    <h3 className="relative mt-1 text-xl font-extrabold text-[#243A35]">{s.title}</h3>
                    <p className="relative mt-2 text-[15px] font-semibold text-[#243A35] leading-snug">{s.summary}</p>
                    <p className="relative mt-2 text-sm text-[#465853] leading-relaxed">{s.detail}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-[#243A35] text-[#F4F1E9]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal className="space-y-5">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight">{ap.cta.title}</h2>
            <p className="text-base sm:text-lg text-[#D6DDD9]">{ap.cta.text}</p>
            <LinkButton to="/be-a-part-of-change" variant="light" size="lg">
              <span>{ap.cta.button}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          </Reveal>
        </div>
      </section>
    </>
  );
}
