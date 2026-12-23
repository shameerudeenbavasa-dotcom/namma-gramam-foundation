import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Ear, Lightbulb, Network, RefreshCcw, Search, Users, type LucideIcon } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { useLanguage } from '../i18n/LanguageContext';

const STEP_ICONS: LucideIcon[] = [Ear, Search, Lightbulb, Network, Users, RefreshCcw];

interface ApproachStepsProps {
  /** Dark variant for use on deep-navy sections. */
  tone?: 'light' | 'dark';
}

/**
 * The six-step approach as a connected journey: numbered icon nodes joined by a line
 * (horizontal on desktop, vertical on mobile). Selecting a step reveals its detail panel.
 */
export function ApproachSteps({ tone = 'light' }: ApproachStepsProps) {
  const { c } = useLanguage();
  const APPROACH = c.approach;
  const steps = APPROACH.steps;
  const [active, setActive] = useState(0);
  const step = steps[active];
  const ActiveIcon = STEP_ICONS[active];
  const isDark = tone === 'dark';
  const progress = active / (steps.length - 1);

  const go = (delta: number) => setActive((prev) => (prev + delta + steps.length) % steps.length);

  return (
    <div>
      {/* Connected step journey */}
      <Reveal>
        <div className="relative">
          {/* Desktop connector line + animated progress */}
          <div className="hidden lg:block absolute top-8 left-[8.33%] right-[8.33%] h-[3px] rounded-full bg-[#E6E6E1]" aria-hidden="true">
            <motion.div
              className="h-full rounded-full bg-[#CE272C] origin-left"
              initial={false}
              animate={{ scaleX: progress }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          {/* Mobile connector line */}
          <div className="lg:hidden absolute top-8 bottom-8 left-8 w-[3px] -translate-x-1/2 rounded-full bg-[#E6E6E1]" aria-hidden="true">
            <motion.div
              className="w-full rounded-full bg-[#CE272C] origin-top h-full"
              initial={false}
              animate={{ scaleY: progress }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <ol role="tablist" aria-label={APPROACH.stepsTitle} className="relative grid grid-cols-1 lg:grid-cols-6 gap-3 lg:gap-2">
            {steps.map((s, idx) => {
              const Icon = STEP_ICONS[idx];
              const selected = idx === active;
              const done = idx < active;
              return (
                <li key={s.number} className="flex lg:block">
                  <button
                    type="button"
                    role="tab"
                    id={`approach-tab-${s.number}`}
                    aria-selected={selected}
                    aria-controls="approach-panel"
                    onClick={() => setActive(idx)}
                    className="group flex lg:flex-col items-center gap-4 lg:gap-3 w-full text-left lg:text-center cursor-pointer rounded-md p-0 focus-visible:outline-offset-4"
                  >
                    <span
                      className={[
                        'relative z-10 inline-flex items-center justify-center w-16 h-16 shrink-0 rounded-full border-[3px] transition-all duration-300',
                        selected
                          ? 'bg-[#586BB0] border-[#CE272C] text-white scale-110 shadow-md ring-4 ring-[#CE272C]/15'
                          : done
                            ? 'bg-[#EEF0F7] border-[#586BB0] text-[#586BB0]'
                            : isDark
                              ? 'bg-[#1B1F26] border-white/25 text-[#B8C4EE] group-hover:border-[#B8C4EE]'
                              : 'bg-white border-[#E6E6E1] text-[#586BB0] group-hover:border-[#586BB0]',
                      ].join(' ')}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                      <span
                        className={[
                          'absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-[26px] h-[26px] px-1 rounded-full text-[11px] font-extrabold tabular-nums border-2',
                          isDark ? 'border-[#111418]' : 'border-[#FAFAF8]',
                          selected ? 'bg-[#CE272C] text-white' : done ? 'bg-[#586BB0] text-white' : 'bg-[#5E6470] text-white',
                        ].join(' ')}
                      >
                        {s.number}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span
                        className={[
                          'block text-sm sm:text-[15px] font-extrabold uppercase tracking-[0.08em] transition-colors',
                          selected
                            ? isDark ? 'text-white' : 'text-[#586BB0]'
                            : isDark ? 'text-[#D9D9D4] group-hover:text-white' : 'text-[#5E6470] group-hover:text-[#111418]',
                        ].join(' ')}
                      >
                        {s.title}
                      </span>
                      <span className={`lg:hidden block mt-0.5 text-xs leading-snug ${isDark ? 'text-[#B8C4EE]' : 'text-[#5E6470]'}`}>
                        {s.summary}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </Reveal>

      {/* Active step detail */}
      <div className="mt-8 lg:mt-10 relative overflow-hidden rounded-lg bg-white border border-[#E6E6E1] p-6 sm:p-8 lg:p-10 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        <span
          className="pointer-events-none select-none absolute -right-2 -bottom-8 text-[9rem] sm:text-[11rem] font-extrabold leading-none text-[#586BB0]/[0.07] tabular-nums"
          aria-hidden="true"
        >
          {step.number}
        </span>
        <AnimatePresence mode="wait">
          <motion.div
            key={step.number}
            role="tabpanel"
            id="approach-panel"
            aria-labelledby={`approach-tab-${step.number}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-10"
          >
            <div className="relative grid grid-cols-1 lg:grid-cols-10 gap-6 lg:gap-10 items-center">
              <div className="lg:col-span-4 flex items-center gap-4">
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-lg bg-[#EEF0F7] text-[#586BB0] shrink-0">
                  <ActiveIcon className="w-7 h-7" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#CE272C]">{c.common.step} {step.number}</p>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#111418]">{step.title}</h3>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-2.5">
                <p className="text-lg sm:text-xl font-semibold text-[#111418] leading-snug">{step.summary}</p>
                <p className="text-sm sm:text-base text-[#5E6470] leading-relaxed">{step.detail}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Outside the part that is replaced for each step, so a button keeps the keyboard focus */}
        <div className="relative lg:col-span-2 flex items-center lg:justify-end gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={c.common.prevStep}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#E6E6E1] text-[#111418] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={c.common.nextStep}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#E6E6E1] text-[#111418] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
