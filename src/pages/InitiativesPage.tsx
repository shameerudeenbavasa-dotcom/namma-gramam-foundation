import { Briefcase, GraduationCap, HeartHandshake, type LucideIcon } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { FlagshipInitiatives } from '../sections/FlagshipInitiatives';
import { PillarFeatures } from '../sections/Pillars';

const JUMP_ICONS: Record<string, LucideIcon> = {
  education: GraduationCap,
  livelihood: Briefcase,
  community: HeartHandshake,
};

export function InitiativesPage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.initiatives);
  const i = c.initiatives;

  return (
    <>
      <PageHeader eyebrow={i.header.eyebrow} title={i.header.title} lead={i.header.lead}>
        <p className="text-base text-[#465853] leading-relaxed max-w-2xl">{i.intro}</p>
        <nav aria-label={i.jumpLabel} className="mt-6 flex flex-wrap gap-2.5">
          {c.pillars.map((p) => {
            const Icon = JUMP_ICONS[p.id] ?? GraduationCap;
            return (
              <a
                key={p.id}
                href={`#${p.id}`}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#DDD7CB] text-sm font-semibold text-[#243A35] hover:border-[#586BB0] hover:text-[#586BB0] transition-colors"
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums text-[#CE272C]">{p.number}</span>
                {p.title}
              </a>
            );
          })}
          <a
            href="#flagship"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#586BB0] text-white text-sm font-semibold hover:bg-[#435494] transition-colors"
          >
            {i.flagship.title}
          </a>
        </nav>
      </PageHeader>

      <section id="pillars" className="scroll-mt-24 py-14 sm:py-18 lg:py-22 bg-[#F4F1E9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PillarFeatures />
        </div>
      </section>

      <section id="flagship" className="scroll-mt-24 py-16 sm:py-20 lg:py-24 bg-[#FAF8F3] border-t border-[#DDD7CB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow={i.flagship.eyebrow} title={i.flagship.title} accentColor="red" />
          </Reveal>
          <FlagshipInitiatives />
        </div>
      </section>
    </>
  );
}
