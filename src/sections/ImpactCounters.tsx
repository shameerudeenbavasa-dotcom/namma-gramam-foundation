import { useEffect, useRef, useState } from 'react';
import { impactCounters, pick } from '../data/siteContent';
import { useLanguage } from '../i18n/LanguageContext';

const COUNT_FOR = 1600;

/** Goes from 0 to 1 once, when the box is first seen. Visitors who turned animations off see the final numbers at once. */
function useCountUp() {
  const box = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (!('IntersectionObserver' in window) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPart(1);
      return;
    }
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        let start = 0;
        const step = (now: number) => {
          start ||= now;
          const t = Math.min(1, (now - start) / COUNT_FOR);
          setPart(1 - (1 - t) ** 3);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return { box, part };
}

/** NGF's numbers on the home page, entered in the control panel. Rendered only when there are some. */
export function ImpactCounters() {
  const { c, language } = useLanguage();
  const { box, part } = useCountUp();
  const show = (n: number, plus: boolean) => n.toLocaleString('en-IN') + (plus ? '+' : '');

  return (
    <section className="sec impact-sec">
      <div className="wrap" ref={box}>
        <div className="center">
          <p className="eyebrow">{c.home.impact.eyebrow}</p>
          <h2>{c.home.impact.title}</h2>
        </div>
        <ul className="impact-list">
          {impactCounters().map((x, i) => {
            const label = pick(x.label, language);
            return (
              <li key={i}>
                <span className="impact-number" aria-hidden="true">
                  {show(Math.round(x.number * part), x.plus)}
                </span>
                <span className="sr-only">{show(x.number, x.plus)} </span>
                <span lang={label.lang} className="impact-label">
                  {label.text}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
