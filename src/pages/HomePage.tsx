import { ArrowRight, BookOpen, Eye, Handshake, HeartHandshake, Lightbulb, Target, UserPlus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LinkButton } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { TamilText } from '../components/TamilText';
import { ORGANISATION_DATA } from '../data/organisation';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { ApproachSteps } from '../sections/ApproachSteps';
import { FlagshipInitiatives } from '../sections/FlagshipInitiatives';
import { HeroSection } from '../sections/HeroSection';
import { PillarCards } from '../sections/Pillars';

const WAY_ICONS = [UserPlus, Lightbulb, Handshake, HeartHandshake, Users];

export function HomePage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.home);
  const h = c.home;

  return (
    <>
      <HeroSection />

      {/* Who we are + vision & mission */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[#FFFFFF] border-b border-[#DFE2EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <Reveal className="lg:col-span-5 space-y-5">
              <SectionHeading eyebrow={h.about.eyebrow} title={h.about.title} accentColor="red" />
              <p className="inline-flex items-center px-3 py-1.5 rounded-md bg-[#EEF0F7] border border-[#586BB0]/25 text-xs font-semibold text-[#586BB0]">
                {c.impact.details.rows[1][1]} · {c.impact.details.rows[3][1]}
              </p>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-7 space-y-6">
              <p className="text-lg sm:text-xl text-[#1E2548] leading-relaxed font-medium">
                {c.about.whoWeAre.paragraphs[0]}
              </p>
              <p className="text-base sm:text-[17px] text-[#4B5070] leading-relaxed">{c.about.whoWeAre.paragraphs[1]}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg bg-white border border-[#DFE2EE] border-t-4 border-t-[#586BB0] p-5">
                  <div className="flex items-center gap-2 text-[#586BB0]">
                    <Eye className="w-5 h-5" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#1E2548]">{c.about.vision.title}</h3>
                  </div>
                  <p className="mt-2 text-sm text-[#4B5070] leading-relaxed">{c.about.vision.text}</p>
                </div>
                <div className="rounded-lg bg-white border border-[#DFE2EE] border-t-4 border-t-[#CE272C] p-5">
                  <div className="flex items-center gap-2 text-[#CE272C]">
                    <Target className="w-5 h-5" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#1E2548]">{c.about.mission.title}</h3>
                  </div>
                  <p className="mt-2 text-sm text-[#4B5070] leading-relaxed">{c.about.mission.text}</p>
                </div>
              </div>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#586BB0] hover:text-[#435494] hover:gap-3 transition-all"
              >
                <span>{h.about.link}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Guiding belief — editorial quote band */}
      <section className="relative overflow-hidden bg-[#586BB0] text-white">
        <div className="bg-editorial-grid absolute inset-0 opacity-20 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/80">{c.about.belief.title}</p>
            <blockquote className="mt-5 text-2xl sm:text-3xl lg:text-[2.3rem] font-bold leading-snug" style={{ fontFamily: 'var(--font-display)' }}>
              <span className="text-[#FBEAEA]" aria-hidden="true">“</span>
              {c.about.belief.paragraphs[0]}
              <span className="text-[#FBEAEA]" aria-hidden="true">”</span>
            </blockquote>
            <p className="mt-5 text-base sm:text-lg text-white/85 max-w-3xl mx-auto">{c.about.belief.paragraphs[1]}</p>
            <div className="mt-7 inline-flex items-center gap-3">
              <span className="w-8 h-[2px] bg-[#CE272C]" aria-hidden="true" />
              <TamilText className="text-lg font-bold">{ORGANISATION_DATA.identityPhraseTamil}</TamilText>
              <span className="w-8 h-[2px] bg-[#CE272C]" aria-hidden="true" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Three strategic pillars */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[#F5F6FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 sm:mb-12">
            <SectionHeading eyebrow={h.pillars.eyebrow} title={h.pillars.title} subtitle={c.initiatives.header.lead} />
            <Link
              to="/initiatives"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#586BB0] hover:text-[#435494] shrink-0"
            >
              <span>{h.pillars.link}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </Reveal>
          <PillarCards />
        </div>
      </section>

      {/* Six-step approach */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[#FFFFFF] border-y border-[#DFE2EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 sm:mb-12">
            <SectionHeading eyebrow={h.approach.eyebrow} title={h.approach.title} subtitle={c.approach.header.lead} />
            <Link
              to="/approach"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#586BB0] hover:text-[#435494] shrink-0"
            >
              <span>{h.approach.link}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </Reveal>
          <ApproachSteps />
        </div>
      </section>

      {/* Flagship initiatives */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[#F5F6FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10 sm:mb-12">
            <SectionHeading eyebrow={c.initiatives.flagship.eyebrow} title={c.initiatives.flagship.title} accentColor="red" />
          </Reveal>
          <FlagshipInitiatives />
        </div>
      </section>

      {/* Be a part of change */}
      <section className="py-16 sm:py-20 bg-[#1E2548] text-[#F5F6FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="rounded-lg bg-[#151A36] border border-white/10 p-7 sm:p-10 lg:p-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#B8C4EE]">
                  <BookOpen className="w-4 h-4 text-[#CE272C]" aria-hidden="true" />
                  <span>{h.change.eyebrow}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-[2.35rem] font-bold leading-tight">{h.change.title}</h2>
                <p className="text-base sm:text-lg text-[#D3D9EC] leading-relaxed">{c.change.header.lead}</p>
                <ul className="flex flex-wrap gap-2 pt-1">
                  {c.change.ways.map((way, i) => {
                    const Icon = WAY_ICONS[i] ?? Users;
                    return (
                      <li key={way.id}>
                        <Link
                          to={`/be-a-part-of-change#${way.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs sm:text-[13px] font-medium text-[#EEF0F7] hover:bg-[#586BB0] hover:border-[#586BB0] hover:text-white transition-colors"
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          {way.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3.5">
                <LinkButton to="/be-a-part-of-change" variant="light" size="lg" className="w-full sm:w-auto lg:min-w-[260px]">
                  <span>{h.change.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </LinkButton>
                <LinkButton
                  to="/contact"
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto lg:min-w-[260px] border-white/30 text-[#F5F6FB] hover:border-white hover:bg-white/10"
                >
                  <span>{c.nav.contact}</span>
                </LinkButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
