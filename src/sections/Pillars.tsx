import { ArrowRight, Briefcase, GraduationCap, HeartHandshake, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OFFICIAL_ASSETS } from '../assets/assetPaths';
import { Reveal } from '../components/Reveal';
import { useLanguage } from '../i18n/LanguageContext';

export type PillarId = 'education' | 'livelihood' | 'community';

export const PILLAR_ICONS: Record<PillarId, LucideIcon> = {
  education: GraduationCap,
  livelihood: Briefcase,
  community: HeartHandshake,
};

/** Each pillar keeps a consistent accent so it is recognisable across pages. */
const PILLAR_ACCENT: Record<PillarId, { bar: string; text: string; chip: string }> = {
  education: { bar: 'bg-[#586BB0]', text: 'text-[#586BB0]', chip: 'bg-[#586BB0]' },
  livelihood: { bar: 'bg-[#CE272C]', text: 'text-[#CE272C]', chip: 'bg-[#CE272C]' },
  community: { bar: 'bg-[#243A35]', text: 'text-[#243A35]', chip: 'bg-[#243A35]' },
};

const PILLAR_BORDER: Record<PillarId, string> = { education: '#586BB0', livelihood: '#CE272C', community: '#243A35' };

/** Three equally weighted pillar cards (Home page). */
export function PillarCards() {
  const { c } = useLanguage();
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
      {c.pillars.map((pillar, idx) => {
        const id = pillar.id as PillarId;
        const Icon = PILLAR_ICONS[id];
        const img = OFFICIAL_ASSETS.pillars[id];
        const accent = PILLAR_ACCENT[id];
        return (
          <Reveal key={pillar.id} delay={idx * 0.06} className="flex">
            <Link
              to={`/initiatives#${pillar.id}`}
              className="group flex flex-col w-full overflow-hidden rounded-lg bg-white border border-[#DDD7CB] hover:border-[#586BB0]/60 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
            >
              <div className="relative overflow-hidden">
                <img
                  src={img.src}
                  alt={pillar.imageAlt}
                  width={img.width}
                  height={img.height}
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover block transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span className={`absolute top-4 left-4 inline-flex items-center justify-center px-3 py-1 rounded text-white text-xs font-extrabold tabular-nums tracking-widest ${accent.chip}`}>
                  {pillar.number}
                </span>
              </div>
              <div className={`h-1 ${accent.bar}`} aria-hidden="true" />
              <div className="flex flex-col flex-1 p-6 sm:p-7">
                <Icon className={`w-7 h-7 ${accent.text}`} aria-hidden="true" />
                <h3 className="mt-4 text-xl sm:text-[22px] font-bold text-[#243A35] leading-snug">{pillar.title}</h3>
                <p className="mt-2.5 text-sm sm:text-[15px] text-[#465853] leading-relaxed flex-1">{pillar.intro}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#586BB0] group-hover:gap-3 transition-all">
                  <span>{c.common.focusAreas}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}

/** Full pillar sections with every focus area (Our Initiatives page). Same size and structure for all three. */
export function PillarFeatures() {
  const { c } = useLanguage();
  return (
    <div className="space-y-10 sm:space-y-14">
      {c.pillars.map((pillar, idx) => {
        const id = pillar.id as PillarId;
        const Icon = PILLAR_ICONS[id];
        const img = OFFICIAL_ASSETS.pillars[id];
        const accent = PILLAR_ACCENT[id];
        const reversed = idx % 2 === 1;
        return (
          <Reveal key={pillar.id}>
            <article
              id={pillar.id}
              aria-labelledby={`${pillar.id}-title`}
              className="scroll-mt-28 relative overflow-hidden bg-[#FAF8F3] border border-[#DDD7CB] rounded-lg p-6 sm:p-9 lg:p-12"
            >
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${accent.bar}`} aria-hidden="true" />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className={`lg:col-span-7 space-y-5 ${reversed ? 'lg:order-2' : ''}`}>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center justify-center px-3 py-1 rounded text-white text-xs font-extrabold tabular-nums tracking-widest ${accent.chip}`}>
                      {pillar.number}
                    </span>
                    <Icon className={`w-5 h-5 ${accent.text}`} aria-hidden="true" />
                  </div>

                  <h3 id={`${pillar.id}-title`} className="text-2xl sm:text-3xl lg:text-[2.1rem] font-bold text-[#243A35] leading-tight">
                    {pillar.title}
                  </h3>

                  <p className="text-base sm:text-[17px] text-[#465853] leading-relaxed">{pillar.intro}</p>

                  <div>
                    <p className={`text-xs font-bold uppercase tracking-[0.12em] mb-3 ${accent.text}`}>
                      {c.common.focusAreas}
                    </p>
                    <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {pillar.focusAreas.map((area, i) => (
                        <li
                          key={area}
                          className="flex items-start gap-2.5 p-3 rounded-md bg-white border border-[#DDD7CB] text-sm font-medium text-[#243A35]"
                        >
                          <span className={`text-xs font-extrabold tabular-nums mt-0.5 ${accent.text}`}>
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span>{area}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className={`lg:col-span-5 ${reversed ? 'lg:order-1' : ''}`}>
                  <figure className="relative">
                    <div
                      className={`hidden sm:block absolute -top-3 ${reversed ? '-left-3 border-l-4 rounded-tl-lg' : '-right-3 border-r-4 rounded-tr-lg'} w-28 h-28 border-t-4 pointer-events-none`}
                      style={{ borderColor: PILLAR_BORDER[id] }}
                      aria-hidden="true"
                    />
                    <div className="overflow-hidden rounded-md border border-[#DDD7CB] bg-[#EAECE6]">
                      <img
                        src={img.src}
                        alt={pillar.imageAlt}
                        width={img.width}
                        height={img.height}
                        loading="lazy"
                        className="w-full aspect-[4/3] object-cover block"
                      />
                    </div>
                  </figure>
                </div>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}

