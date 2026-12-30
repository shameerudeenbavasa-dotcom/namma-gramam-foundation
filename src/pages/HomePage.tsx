import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { OFFICIAL_ASSETS } from '../assets/assetPaths';
import { ORGANISATION_DATA } from '../data/organisation';
import { PARTNERS } from '../data/partners';
import { anyToJoin, heroLeaves, impactCounters, isShown } from '../data/siteContent';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { contactLink, PARTNERS_ROUTE } from '../i18n/routes';
import '../styles/home.css';
import { ImpactCounters } from '../sections/ImpactCounters';
import { IdentityPhrase } from '../components/IdentityPhrase';

/**
 * Home page. Design, layout and animations follow the team handover
 * (Google Drive: "NGF Website – Team handover/ngf-website/index.html"):
 * falling leaves and sun motes, word-by-word title rise, rotating phrase,
 * scroll reveals, and the expanding pillar panels.
 */

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const PILLAR_IDS = ['education', 'livelihood', 'community'] as const;

function Arrow() {
  return (
    <span className="arr" aria-hidden="true">
      →
    </span>
  );
}

/** Adds `.in` to every `.reveal` inside the page once it scrolls into view (same rules as the handover main.js). */
function useScrollReveal(root: RefObject<HTMLElement | null>, language: string) {
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const els = Array.from(host.querySelectorAll<HTMLElement>('.reveal:not(.in)'));
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 48px 0px' },
    );
    els.forEach((el) => io.observe(el));
    const revealVisible = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      els.forEach((el) => {
        if (!el.classList.contains('in') && el.getBoundingClientRect().top <= vh + 40) el.classList.add('in');
      });
    };
    const raf = requestAnimationFrame(revealVisible);
    window.addEventListener('scroll', revealVisible, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', revealVisible);
    };
  }, [root, language]);
}

type RotItem = { id: number; text: string; state: 'is-entering' | 'is-active' | 'is-leaving' };

/** The hero's rotating phrase: slides each phrase up and out, and eases the slot width to fit the next one. */
function RotatingPhrase({ phrases }: { phrases: readonly string[] }) {
  const probeRef = useRef<HTMLSpanElement>(null);
  const idxRef = useRef(0);
  const idRef = useRef(0);
  const [items, setItems] = useState<RotItem[]>([{ id: 0, text: phrases[0] ?? '', state: 'is-active' }]);
  const [target, setTarget] = useState(phrases[0] ?? '');
  const [width, setWidth] = useState<number>();

  // Language changed: restart from the first phrase.
  useEffect(() => {
    idxRef.current = 0;
    idRef.current += 1;
    setItems([{ id: idRef.current, text: phrases[0] ?? '', state: 'is-active' }]);
    setTarget(phrases[0] ?? '');
  }, [phrases]);

  // Measure the phrase that is (or is about to be) showing, so the slot width eases to fit it.
  useLayoutEffect(() => {
    let alive = true;
    const measure = () => {
      if (alive && probeRef.current) setWidth(Math.ceil(probeRef.current.getBoundingClientRect().width) + 2);
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => undefined);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      alive = false;
      window.removeEventListener('resize', measure);
    };
  }, [target]);

  useEffect(() => {
    if (prefersReducedMotion() || phrases.length < 2) return;
    const timers: number[] = [];
    const interval = window.setInterval(() => {
      idxRef.current = (idxRef.current + 1) % phrases.length;
      const next = phrases[idxRef.current];
      idRef.current += 1;
      const nextId = idRef.current;
      setTarget(next);
      setItems((prev) => [
        ...prev.filter((p) => p.state !== 'is-leaving').map((p) => ({ ...p, state: 'is-leaving' as const })),
        { id: nextId, text: next, state: 'is-entering' },
      ]);
      // Let the entering phrase paint at its start position, then transition it in.
      timers.push(
        window.setTimeout(() => {
          requestAnimationFrame(() =>
            setItems((prev) => prev.map((p) => (p.id === nextId ? { ...p, state: 'is-active' } : p))),
          );
        }, 20),
      );
      timers.push(window.setTimeout(() => setItems((prev) => prev.filter((p) => p.state !== 'is-leaving')), 560));
    }, 2800);
    return () => {
      window.clearInterval(interval);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [phrases]);

  return (
    <span className="rot-slot" style={width ? { width } : undefined}>
      {items.map((item) => (
        <span key={item.id} className={`rot-word ${item.state}`}>
          {item.text}
        </span>
      ))}
      <span
        ref={probeRef}
        className="rot-word"
        aria-hidden="true"
        style={{ position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }}
      >
        {target}
      </span>
    </span>
  );
}

const LEAF_A = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19.5 3.5C11.8 4.2 6.2 9.4 4.5 18.8c-.1.5.4.9.9.7C14.1 17.1 19 11.4 19.5 3.5z" fill="currentColor" />
    <path d="M5.2 18.6C9.5 13.5 14 9.2 18.8 4.6" stroke="rgba(255,255,255,.35)" strokeWidth="1" strokeLinecap="round" fill="none" />
  </svg>
);
const LEAF_B = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17.5 2.5C10 5 5.2 11.5 5 19.5c0 .5.5.8 1 .6 7.4-2.8 11.8-9.2 11.5-17.6z" fill="currentColor" />
    <path d="M5.8 19.2c3.5-5 7.4-10 11.2-15.4" stroke="rgba(255,255,255,.32)" strokeWidth="1" strokeLinecap="round" fill="none" />
  </svg>
);

function HeroNature() {
  return (
    <div className="hero-nature" aria-hidden="true">
      <span className="leaf l1">{LEAF_A}</span>
      <span className="leaf l2 leaf-hide-sm">{LEAF_B}</span>
      <span className="leaf l3 leaf-hide-sm">{LEAF_A}</span>
      <span className="leaf l4">{LEAF_B}</span>
      <span className="leaf l5 leaf-hide-sm">{LEAF_A}</span>
      <span className="leaf l6">{LEAF_B}</span>
      <span className="leaf l7">{LEAF_A}</span>
      <span className="sun-mote m1" />
      <span className="sun-mote m2" />
      <span className="sun-mote m3 sun-hide-sm" />
      <span className="sun-mote m4" />
      <span className="sun-mote m5 sun-hide-sm" />
      <span className="sun-mote m6" />
    </div>
  );
}

/** The hero photo's branches, cut out so they can sway in the wind. Mirrors the photo's cover sizing. */
function HeroBranch({ leaves }: { leaves: NonNullable<ReturnType<typeof heroLeaves>> }) {
  return (
    <div className="hero-branch-frame" style={{ '--pw': leaves.width, '--ph': leaves.height } as CSSProperties} aria-hidden="true">
      <div className="hero-photo-box">
        {leaves.canopy.map((piece, i) => (
          <img
            key={piece.src}
            className={`hero-canopy c${i + 1}`}
            src={piece.src}
            alt=""
            width={piece.width}
            height={piece.height}
            style={{ top: `${(leaves.canopyTop / leaves.height) * 100}%`, left: `${(piece.x / leaves.width) * 100}%`, width: `${(piece.width / leaves.width) * 100}%` }}
          />
        ))}
        <div className="hero-branch" style={{ left: `${(leaves.branchLeft / leaves.width) * 100}%`, top: `${(leaves.branchTop / leaves.height) * 100}%`, width: `${(leaves.branch.width / leaves.width) * 100}%` }}>
          <img src={leaves.branch.src} alt="" width={leaves.branch.width} height={leaves.branch.height} />
        </div>
      </div>
    </div>
  );
}

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;
const stagger = (ms: number, extra?: CSSProperties) => ({ '--stagger': `${ms}ms`, ...extra }) as CSSProperties;

export function HomePage() {
  const { c, language } = useLanguage();
  usePageTitle(c.pageTitles.home);
  const h = c.home;
  const pageRef = useRef<HTMLDivElement>(null);
  const [openPillar, setOpenPillar] = useState<Record<string, boolean>>({ education: true });

  useScrollReveal(pageRef, language);

  // The photo is shown exactly as uploaded. Never put a white layer over it: that made NGF's new picture look faded.
  const leaves = heroLeaves();
  const heroImage = `url(${leaves?.background ?? OFFICIAL_ASSETS.hero.src})`;
  const { nok, nol } = c.initiatives.flagship;

  return (
    <div className="ngf-home" ref={pageRef}>
      {/* ------------------------------------------------------------ Hero */}
      <section className="hero" style={{ backgroundImage: heroImage }}>
        <HeroNature />
        {leaves ? <HeroBranch leaves={leaves} /> : null}
        <div className="wrap">
          <p className="welcome fade" style={d(0.05)}>
            {h.hero.welcome}
          </p>
          <h1 className="serif hero-title" aria-label={h.hero.aria} key={language}>
            <span aria-hidden="true">
              <span className="line-wrap">
                {h.hero.words.map((word, i) => (
                  <span key={`${word}-${i}`}>
                    <span className="w">
                      <span style={d(0.08 + i * 0.06)}>{word}</span>
                    </span>{' '}
                  </span>
                ))}
              </span>
              <span className="hero-rot-line fade" style={d(0.42)}>
                {h.hero.with ? <span className="hero-with">{h.hero.with}</span> : null}
                <RotatingPhrase phrases={h.hero.phrases} />
              </span>
            </span>
          </h1>
          <p className="identity fade" style={d(0.5)}>
            <span className="identity-en">
              <span className="dot" aria-hidden="true" />
              <IdentityPhrase />
            </span>
          </p>
          <p className="hero-desc fade" style={d(0.58)}>
            {h.hero.desc}
          </p>
          {anyToJoin() ? (
            <div className="hero-actions fade" style={d(0.66)}>
              <Link className="btn btn-blue" to="/events">
                {c.events.joinEvents}
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      {/* ------------------------------------------------------------ About */}
      <section className="sec">
        <div className="wrap split">
          <div className="reveal" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <img
              className="about-mark"
              src={OFFICIAL_ASSETS.logo.src}
              alt="Namma Gramam Foundation – Namma Oor, Namma Uyir"
              width={OFFICIAL_ASSETS.logo.width}
              height={OFFICIAL_ASSETS.logo.height}
              loading="lazy"
            />
            <h2>{h.about.title}</h2>
          </div>
          <div className="reveal" style={stagger(80, { display: 'flex', flexDirection: 'column', gap: 28 })}>
            <p className="lead">{c.about.whoWeAre.paragraphs[0]}</p>
            <div className="vm-grid">
              <div className="vm-item">
                <p className="eyebrow eyebrow-blue">{c.about.vision.title}</p>
                <p className="muted">{c.about.vision.text}</p>
              </div>
              <div className="vm-item">
                <p className="eyebrow eyebrow-blue">{c.about.mission.title}</p>
                <p className="muted">{c.about.mission.text}</p>
              </div>
            </div>
            <Link className="text-link" to="/about" style={{ alignSelf: 'flex-start' }}>
              {h.about.link} <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Numbers */}
      {impactCounters().length ? <ImpactCounters /> : null}

      {/* ----------------------------------------------------- Guiding belief */}
      <section className="sec belief-sec" style={{ backgroundImage: `url(${OFFICIAL_ASSETS.beliefBackground.src})` }}>
        <div className="wrap center reveal" style={{ maxWidth: 960 }}>
          <p className="eyebrow">{h.belief.eyebrow}</p>
          <p className="quote">“{c.about.belief.paragraphs[0]}”</p>
          <span className="rule" aria-hidden="true" />
          <p className="muted" style={{ margin: 0, fontSize: 17, maxWidth: 640 }}>
            {c.about.belief.paragraphs[1]}
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------ Pillars */}
      <section className="sec pillars-sec">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">{h.pillars.eyebrow}</p>
              <h2>{h.pillars.title}</h2>
            </div>
            <Link className="text-link" to="/initiatives">
              {h.pillars.link} <Arrow />
            </Link>
          </div>
          <div className="pillars-bridge reveal">
            <p className="pillars-concept">{h.pillars.concept}</p>
            <div className="pillars-thread" aria-hidden="true">
              <span>01</span>
              <i />
              <span>02</span>
              <i />
              <span>03</span>
            </div>
          </div>
          <div className="pillars-stage">
            {PILLAR_IDS.map((id, i) => {
              const pillar = c.pillars.find((p) => p.id === id);
              if (!pillar) return null;
              const img = OFFICIAL_ASSETS.pillars[id];
              const open = !!openPillar[id];
              const bodyId = `pillar-body-${i + 1}`;
              return (
                <article key={id} className={`pillar-panel pillar-panel--${i + 1} img-reveal reveal`} style={stagger(i * 100)}>
                  <div className="pillar-visual">
                    <img src={img.src} alt={pillar.imageAlt} width={img.width} height={img.height} loading="lazy" />
                    <div className="pillar-scrim" aria-hidden="true" />
                    <div className="pillar-meta">
                      <span className="pillar-big-num">{pillar.number}</span>
                      <span className="pillar-badge">{h.pillars.badge}</span>
                    </div>
                    <div className="pillar-headline">
                      <span className="pillar-accent" aria-hidden="true" />
                      <h3>{pillar.title}</h3>
                    </div>
                  </div>
                  <div className="pillar-details">
                    <button
                      type="button"
                      className="pillar-toggle"
                      aria-expanded={open}
                      aria-controls={bodyId}
                      onClick={() => setOpenPillar((prev) => ({ ...prev, [id]: !prev[id] }))}
                    >
                      <span>{h.pillars.toggle}</span>
                      <span className="pillar-toggle-icon" aria-hidden="true" />
                    </button>
                    <div id={bodyId} className={`pillar-body${open ? ' open' : ''}`}>
                      <div className="pillar-body-inner">
                        <p className="pillar-intro">{pillar.intro}</p>
                        <ul className="pillar-list">
                          {pillar.focusAreas.map((area) => (
                            <li key={area}>{area}</li>
                          ))}
                        </ul>
                        <Link className="pillar-link" to={`/initiatives#${id}`}>
                          {h.pillars.viewFull} <Arrow />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- Approach */}
      <section className="sec sec-tight-top">
        <div className="wrap split split-wide-right">
          <div className="reveal" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p className="eyebrow">{h.approach.eyebrow}</p>
            <h2>{h.approach.title}</h2>
            <p className="muted" style={{ margin: 0 }}>
              {h.approach.sub}
            </p>
            <Link className="text-link" to="/approach" style={{ alignSelf: 'flex-start' }}>
              {h.approach.link} <Arrow />
            </Link>
          </div>
          <div className="reveal" style={stagger(80)}>
            <ol className="steps">
              {c.approach.steps.map((step, i) => (
                <li key={step.number}>
                  <span className="n" style={i === c.approach.steps.length - 1 ? { color: 'var(--red)' } : undefined}>
                    {step.number}
                  </span>
                  <span className="t">{step.title}</span>
                  <span className="d">{step.summary}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Initiatives */}
      <section className="sec sec-alt">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="eyebrow">{h.work.eyebrow}</p>
              <h2>{h.work.title}</h2>
            </div>
            <Link className="text-link" to="/initiatives#flagship">
              {h.work.link} <Arrow />
            </Link>
          </div>
          <div className="initiatives-grid">
            <article className="card shadow interactive nok-card reveal">
              <div className="nok-media img-reveal reveal">
                <img
                  src={OFFICIAL_ASSETS.storytelling.src}
                  alt=""
                  width={OFFICIAL_ASSETS.storytelling.width}
                  height={OFFICIAL_ASSETS.storytelling.height}
                  loading="lazy"
                />
                <span className="nok-caption">{h.work.nokCaption}</span>
              </div>
              <div className="nok-body">
                <span className="tag live">{h.work.nokTag}</span>
                <h3 style={{ fontSize: 27 }}>
                  {nok.name}{' '}
                  <span className="muted" style={{ fontSize: 19 }}>
                    ({nok.code})
                  </span>
                </h3>
                <p className="muted" style={{ margin: 0, fontSize: 15 }}>
                  {h.work.nokDesc}
                </p>
                <Link className="text-link" to="/stories#namma-oor-kathai">
                  {h.work.nokLink} <Arrow />
                </Link>
              </div>
            </article>
            <article className="card dashed reveal" style={stagger(100, { justifyContent: 'center', gap: 14 })}>
              <span className="tag plan">{h.work.nolTag}</span>
              <h3 style={{ fontSize: 27 }}>
                {nol.name}{' '}
                <span className="muted" style={{ fontSize: 19 }}>
                  ({nol.code})
                </span>
              </h3>
              <p className="muted" style={{ margin: 0, fontSize: 15 }}>
                {h.work.nolDesc}
              </p>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--soft)', fontStyle: 'italic' }}>{h.work.nolNote}</p>
            </article>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Partnerships */}
      {isShown('partners') ? (
        <section className="sec">
          <div className="wrap split" style={{ alignItems: 'flex-start' }}>
            <div className="reveal" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <p className="eyebrow">{h.partners.eyebrow}</p>
              <h2>
                {h.partners.titleStart} <em style={{ color: 'var(--blue)' }}>{h.partners.titleEm}</em>
              </h2>
              <p className="muted" style={{ margin: 0, fontSize: 17 }}>
                {h.partners.intro}
              </p>
              <Link className="btn btn-blue" style={{ alignSelf: 'flex-start' }} to={contactLink('partnership')}>
                {h.partners.button}
              </Link>
              {PARTNERS.length ? (
                <Link className="text-link" style={{ alignSelf: 'flex-start' }} to={PARTNERS_ROUTE}>
                  {c.partners.link} <Arrow />
                </Link>
              ) : null}
            </div>
            <div className="reveal" style={stagger(80)}>
              <ul className="rows">
                {c.change.partner.partners.map((partner) => (
                  <li key={partner}>
                    <Link to={contactLink('partnership')}>
                      <span>{partner}</span>
                      <span className="row-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {/* -------------------------------------------------- Ways to contribute */}
      <section className={isShown('partners') ? 'sec sec-tight-top' : 'sec'}>
        <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          <div className="reveal" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p className="eyebrow">{h.ways.eyebrow}</p>
            <h2>{h.ways.title}</h2>
          </div>
          <div className="g5">
            {h.ways.items.map((way, i) => (
              <Link
                key={way.id}
                to={`/be-a-part-of-change#${way.id}`}
                className="card sm interactive reveal"
                style={stagger(i * 65, { textDecoration: 'none', color: 'var(--ink)' })}
              >
                <h3>{way.title}</h3>
                <p>{way.text}</p>
              </Link>
            ))}
          </div>
          <Link className="btn btn-blue" style={{ alignSelf: 'flex-start' }} to="/volunteer">
            {h.ways.button}
          </Link>
        </div>
      </section>

      {/* ---------------------------------------------------------------- CTA */}
      <section className="cta">
        <div className="center reveal">
          <h2 className="serif">
            {h.cta.headingStart} <em style={{ color: 'var(--blue)' }}>{h.cta.headingEm}</em>
          </h2>
          <p className="muted" style={{ margin: 0, fontSize: 17 }}>
            {h.cta.sub}
          </p>
          <div
            style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '14px 20px', alignItems: 'center', maxWidth: '100%' }}
          >
            <Link className="btn btn-blue" to="/contact">
              {h.cta.button}
            </Link>
            <a className="break" href={`mailto:${ORGANISATION_DATA.contact.email}`} style={{ fontWeight: 500 }}>
              {ORGANISATION_DATA.contact.email}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
