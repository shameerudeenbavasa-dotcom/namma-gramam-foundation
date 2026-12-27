import { motion } from 'framer-motion';
import { ArrowRight, BookOpenText, Camera, FlaskConical, Info } from 'lucide-react';
import { LinkButton } from '../components/Button';
import { OFFICIAL_ASSETS } from '../assets/assetPaths';
import { PendingNote } from '../components/PendingNote';
import { Reveal } from '../components/Reveal';
import { StoryList } from '../components/StoryList';
import { storiesIn } from '../data/siteContent';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Namma Oor Kathai (existing) and Namma Oor Lab (concept only), styled differently
 * so the proposed initiative can never be mistaken for an operating one.
 */
export function FlagshipInitiatives() {
  const { c } = useLanguage();
  const { nok, nol, programs } = c.initiatives.flagship;
  const conducted = storiesIn('programs');

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Existing initiative */}
      <Reveal className="flex">
        <article
          id="namma-oor-kathai"
          className="scroll-mt-28 relative flex flex-col w-full overflow-hidden rounded-lg bg-[#111418] text-[#FAFAF8] p-6 sm:p-8 lg:p-10"
        >
          <span
            className="pointer-events-none select-none absolute -right-3 -top-6 text-[8rem] font-extrabold leading-none text-white/[0.05] font-mono"
            aria-hidden="true"
          >
            {nok.code}
          </span>
          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#CE272C] text-white text-xs font-bold uppercase tracking-[0.08em]">
              <span className="relative flex w-2 h-2" aria-hidden="true">
                <span className="absolute inline-flex w-full h-full rounded-full bg-white opacity-75 animate-ping" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-white" />
              </span>
              <span>{nok.status}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold tracking-widest text-[#B8C4EE]">
              <BookOpenText className="w-4 h-4" aria-hidden="true" />
              <span>{nok.code}</span>
            </span>
          </div>

          <div className="relative mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#B8C4EE]">{nok.name}</p>
              <h3 className="mt-2 text-2xl sm:text-3xl lg:text-[2.2rem] font-bold leading-tight">{nok.heading}</h3>

              <div className="mt-4 space-y-3 text-[15px] sm:text-base text-[#D9D9D4] leading-relaxed">
                {nok.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5">
              <ul className="flex flex-wrap gap-2">
                {nok.themes.map((theme) => (
                  <li
                    key={theme}
                    className="px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-[#EEF0F7]"
                  >
                    {theme}
                  </li>
                ))}
              </ul>

              <div className="space-y-4">
                <figure className="overflow-hidden rounded-lg border border-white/15 bg-white">
                  <img
                    src={OFFICIAL_ASSETS.storytelling.src}
                    alt=""
                    width={OFFICIAL_ASSETS.storytelling.width}
                    height={OFFICIAL_ASSETS.storytelling.height}
                    loading="lazy"
                    className="w-full h-auto block"
                  />
                  <figcaption className="flex items-center gap-1.5 px-3 py-2 text-xs text-[#5E6470] border-t border-[#E6E6E1]">
                    <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{c.home.work.nokCaption}</span>
                  </figcaption>
                </figure>
                <LinkButton to="/stories#namma-oor-kathai" variant="light" size="md">
                  <span>{nok.storiesCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </LinkButton>
              </div>
            </div>
          </div>
        </article>
      </Reveal>

      {/* Proposed initiative — concept only */}
      <Reveal delay={0.08} className="flex">
        <article
          id="namma-oor-lab"
          className="scroll-mt-28 relative flex flex-col w-full rounded-lg bg-[#EEF0F7]/75 border-2 border-dashed border-[#586BB0]/45 p-6 sm:p-8 lg:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white border border-[#586BB0]/35 text-[#586BB0] text-xs font-bold uppercase tracking-[0.06em]">
              <FlaskConical className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{nol.status}</span>
            </span>
            <span className="text-xs font-mono font-bold tracking-widest text-[#586BB0]">{nol.code}</span>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#586BB0]">{nol.name}</p>
              <h3 className="mt-2 text-2xl sm:text-3xl lg:text-[2.2rem] font-bold text-[#111418] leading-tight">{nol.heading}</h3>

              <div className="mt-4 space-y-3 text-[15px] sm:text-base text-[#5E6470] leading-relaxed">
                {nol.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <figure className="lg:col-span-5">
              <NolVisionGraphic centre={nol.illustrationCentre} areas={nol.illustrationAreas} />
              <figcaption className="mt-3 flex items-start gap-2 text-xs font-semibold text-[#111418]">
                <Info className="w-4 h-4 text-[#586BB0] shrink-0" aria-hidden="true" />
                <span>{nol.illustrationLabel}</span>
              </figcaption>
            </figure>
          </div>
        </article>
      </Reveal>

      {/* Programs already held, added by NGF's team in the control panel */}
      <Reveal>
        <section id="programs" aria-labelledby="programs-title" className="scroll-mt-28 rounded-lg bg-white border border-[#E6E6E1] border-t-4 border-t-[#CE272C] p-6 sm:p-8 lg:p-10">
          <h3 id="programs-title" className="text-2xl sm:text-3xl font-bold text-[#111418] leading-tight">
            {programs.title}
          </h3>
          <p className="mt-2.5 text-[15px] sm:text-base text-[#5E6470] leading-relaxed max-w-3xl">{programs.text}</p>
          <div className="mt-6">{conducted.length ? <StoryList stories={conducted} /> : <PendingNote>{programs.emptyNote}</PendingNote>}</div>
        </section>
      </Reveal>
    </div>
  );
}

/** Conceptual hub-and-spoke vision graphic. Deliberately abstract: it shows ideas, not a building. */
function NolVisionGraphic({ centre, areas }: { centre: string; areas: readonly string[] }) {
  const cx = 220;
  const cy = 172;
  const r = 118;
  const nodes = areas.map((label, i) => {
    const angle = (Math.PI * 2 * i) / areas.length - Math.PI / 2;
    return { label, x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });

  return (
    <motion.div
      className="rounded-md bg-white border border-[#586BB0]/25 p-3 sm:p-4"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
    >
      <svg
        viewBox="0 0 440 344"
        role="img"
        aria-label={`${centre}: ${areas.join(', ')}`}
        className="w-full h-auto overflow-visible"
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#586BB0" strokeOpacity="0.25" strokeDasharray="4 6" />
        {nodes.map((n, i) => (
          <motion.line
            key={`line-${n.label}`}
            x1={cx}
            y1={cy}
            x2={n.x}
            y2={n.y}
            stroke={i % 2 === 0 ? '#586BB0' : '#CE272C'}
            strokeOpacity="0.55"
            strokeWidth="2"
            variants={{ hidden: { pathLength: 0 }, shown: { pathLength: 1, transition: { duration: 0.6, delay: 0.08 * i } } }}
          />
        ))}
        <circle cx={cx} cy={cy} r="46" fill="#586BB0" />
        <circle cx={cx} cy={cy} r="52" fill="none" stroke="#CE272C" strokeWidth="2" strokeOpacity="0.6" />
        <foreignObject x={cx - 44} y={cy - 30} width="88" height="60">
          <div className="w-full h-full flex items-center justify-center text-center text-[11px] leading-tight font-bold text-white px-1">
            {centre}
          </div>
        </foreignObject>
        {nodes.map((n, i) => (
          <motion.g
            key={n.label}
            variants={{ hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.35, delay: 0.25 + 0.08 * i } } }}
          >
            <circle cx={n.x} cy={n.y} r="43" fill="#FFFFFF" stroke={i % 2 === 0 ? '#586BB0' : '#CE272C'} strokeWidth="2" />
            <foreignObject x={n.x - 41} y={n.y - 24} width="82" height="48">
              <div className="w-full h-full flex items-center justify-center text-center text-[8.5px] leading-[1.2] font-semibold text-[#111418] [overflow-wrap:anywhere]">
                {n.label}
              </div>
            </foreignObject>
          </motion.g>
        ))}
      </svg>
    </motion.div>
  );
}
