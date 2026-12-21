import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { OFFICIAL_ASSETS } from '../assets/assetPaths';
import { LinkButton } from '../components/Button';
import { TamilText } from '../components/TamilText';
import { ORGANISATION_DATA } from '../data/organisation';
import { useLanguage } from '../i18n/LanguageContext';

export function HeroSection() {
  const { language, c } = useLanguage();
  const HOME = c.home;
  const isTamil = language === 'ta';
  return (
    <section className="relative bg-[#F4F1E9] border-b border-[#DDD7CB] overflow-hidden">
      {/* Subtle paper-grid texture */}
      <div className="bg-editorial-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-14 lg:py-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-10 items-center">
          {/* LEFT COLUMN — Staggered Editorial Typography & CTAs */}
          <div className="lg:col-span-5 xl:col-span-5 space-y-5 sm:space-y-6 min-w-0">
            <motion.div
              initial={{ opacity: 0.85, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-md bg-[#FAF8F3] border border-[#DDD7CB] text-[11px] sm:text-xs font-bold uppercase tracking-[0.11em] text-[#243A35] max-w-full"
            >
              <span className="w-2 h-2 rounded-full bg-[#CE272C] shrink-0" aria-hidden="true" />
              <span className="leading-snug">{HOME.hero.eyebrow}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0.9, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className={[
                'font-extrabold text-[#243A35] tracking-tight break-words',
                isTamil
                  ? 'text-[1.45rem] min-[400px]:text-[1.65rem] sm:text-[2.1rem] lg:text-[2.05rem] xl:text-[2.3rem] leading-[1.32]'
                  : 'text-[1.95rem] min-[400px]:text-[2.15rem] sm:text-5xl lg:text-[2.85rem] xl:text-[3.2rem] leading-[1.1]',
              ].join(' ')}
            >
              <span className="block">{c.brand.taglineLine1}</span>
              <span className="block text-[#586BB0]">{c.brand.taglineLine2}</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0.9, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.38, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3 pl-3.5 border-l-[3px] border-[#CE272C]"
            >
              <TamilText className="text-base sm:text-lg font-bold tracking-wide text-[#586BB0]">
                {ORGANISATION_DATA.identityPhraseTamil}
              </TamilText>
            </motion.div>

            <motion.p
              initial={{ opacity: 0.9, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="text-[15.5px] sm:text-[17px] text-[#465853] leading-relaxed max-w-xl"
            >
              {HOME.hero.supporting}
            </motion.p>

            <motion.div
              initial={{ opacity: 0.9, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={isTamil ? 'flex flex-col gap-3 pt-1 max-w-md' : 'flex flex-col sm:flex-row sm:items-center gap-3 pt-1'}
            >
              <LinkButton to="/initiatives" variant="primary" size="lg" className={isTamil ? 'w-full' : 'w-full sm:w-auto'}>
                <span>{HOME.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton to="/be-a-part-of-change" variant="secondary" size="lg" className={isTamil ? 'w-full' : 'w-full sm:w-auto'}>
                <span>{HOME.hero.secondaryCta}</span>
              </LinkButton>
            </motion.div>
          </div>

          {/* RIGHT COLUMN — CRED-Inspired Organic Brush-Stroke Visual Composition */}
          <div className="lg:col-span-7 xl:col-span-7">
            <div className="relative mx-auto max-w-[660px] py-3 sm:py-5 px-2 sm:px-6">
              {/* Organic Deep Green & Warm Accent Brush-Stroke Shapes Behind Image */}
              <motion.svg
                initial={{ opacity: 0.65, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                viewBox="0 0 720 520"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full pointer-events-none select-none"
              >
                {/* Broad organic deep-green brush sweep */}
                <path
                  d="M68 124C140 42 328 18 486 44C626 67 702 152 694 268C686 382 612 468 468 492C312 518 118 486 58 386C8 302 8 192 68 124Z"
                  fill="#243A35"
                  fillOpacity="0.14"
                />
                {/* Richer deep-green dynamic brush stroke upper-left to lower-right */}
                <path
                  d="M36 226C106 112 246 48 418 72C564 92 678 186 670 302C662 406 544 468 388 474C224 480 68 424 32 324C16 280 20 252 36 226Z"
                  fill="#243A35"
                  fillOpacity="0.22"
                />
                {/* Warm ochre/amber rural sunlight accent stroke */}
                <path
                  d="M462 34C578 46 664 106 688 198"
                  stroke="#C88D2B"
                  strokeOpacity="0.45"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Institutional NGF Blue expressive bottom-left curve */}
                <path
                  d="M44 378C96 452 212 496 346 488"
                  stroke="#586BB0"
                  strokeOpacity="0.42"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Subtle red seed accent dot */}
                <circle cx="662" cy="86" r="10" fill="#CE272C" fillOpacity="0.78" />
              </motion.svg>

              {/* Hero Collage Integrated Without Plain Rectangular Card */}
              <motion.div
                initial={{ opacity: 0.85, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10"
              >
                <div
                  className="overflow-hidden shadow-md bg-[#F4F1E9]"
                  style={{
                    borderRadius: '44% 56% 38% 62% / 14% 18% 14% 16%',
                    boxShadow: '0 22px 45px -20px rgba(36, 58, 53, 0.25)',
                  }}
                >
                  <img
                    src={OFFICIAL_ASSETS.hero.src}
                    alt={HOME.hero.imageAlt}
                    width={OFFICIAL_ASSETS.hero.width}
                    height={OFFICIAL_ASSETS.hero.height}
                    fetchPriority="high"
                    className="w-full h-auto block object-contain"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
