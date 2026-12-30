import { ArrowRight, Compass, Eye, ScrollText, ShieldCheck, Sparkles, Target, UserRound } from 'lucide-react';
import { OFFICIAL_ASSETS } from '../assets/assetPaths';
import { BrandLogo } from '../components/BrandLogo';
import { LinkButton } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { PendingNote } from '../components/PendingNote';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { TamilText } from '../components/TamilText';
import { ORGANISATION_DATA } from '../data/organisation';
import { isShown } from '../data/siteContent';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { IdentityPhrase } from '../components/IdentityPhrase';

export function AboutPage() {
  const { language, c } = useLanguage();
  usePageTitle(c.pageTitles.about);
  const a = c.about;

  const pillars3 = [
    { icon: Eye, title: a.vision.title, body: [a.vision.text], accent: '#586BB0' },
    { icon: Target, title: a.mission.title, body: [a.mission.text], accent: '#CE272C' },
    { icon: Compass, title: a.belief.title, body: a.belief.paragraphs, accent: '#111418' },
  ];

  return (
    <>
      <PageHeader eyebrow={a.header.eyebrow} title={a.header.title} lead={a.header.lead}>
        <p className="inline-flex items-center gap-3 text-lg sm:text-xl font-bold text-[#586BB0]">
          <span className="w-7 h-[2px] bg-[#CE272C]" aria-hidden="true" />
          <IdentityPhrase />
        </p>
      </PageHeader>

      {/* 1.1 Who we are */}
      <section id="who-we-are" className="py-16 sm:py-20 lg:py-24 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal className="lg:col-span-6 space-y-5">
            <SectionHeading eyebrow={a.whoWeAre.eyebrow} title={a.whoWeAre.title} accentColor="red" />
            <p className="text-lg sm:text-xl text-[#111418] font-medium leading-relaxed">{a.whoWeAre.paragraphs[0]}</p>
            {a.whoWeAre.paragraphs.slice(1).map((p) => (
              <p key={p} className="text-base sm:text-[17px] text-[#5E6470] leading-relaxed">
                {p}
              </p>
            ))}
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6">
            <figure className="relative">
              <div className="absolute -top-4 -left-4 w-32 h-32 border-t-4 border-l-4 border-[#586BB0] rounded-tl-lg pointer-events-none hidden sm:block" aria-hidden="true" />
              <div className="absolute -bottom-4 -right-4 w-32 h-32 border-b-4 border-r-4 border-[#CE272C] rounded-br-lg pointer-events-none hidden sm:block" aria-hidden="true" />
              <div className="overflow-hidden rounded-lg border border-[#E6E6E1] bg-white shadow-md">
                <img
                  src={OFFICIAL_ASSETS.hero.src}
                  alt={a.whoWeAre.imageAlt}
                  width={OFFICIAL_ASSETS.hero.width}
                  height={OFFICIAL_ASSETS.hero.height}
                  loading="lazy"
                  className="w-full h-auto block"
                />
              </div>
              <div className="absolute -bottom-6 left-6 shadow-lg rounded-md">
                <BrandLogo size="sm" framed className="border-[#E6E6E1]" />
              </div>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* 1.2 – 1.4 Vision, mission, guiding belief */}
      <section id="vision-mission" className="py-16 sm:py-20 bg-[#FFFFFF] border-y border-[#E6E6E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {pillars3.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 0.06} className="flex">
              <article
                className="relative w-full rounded-lg bg-white border border-[#E6E6E1] p-7 sm:p-8 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                style={{ borderTop: `4px solid ${item.accent}` }}
              >
                <span
                  className="inline-flex items-center justify-center w-12 h-12 rounded-full"
                  style={{ backgroundColor: `${item.accent}14`, color: item.accent }}
                >
                  <item.icon className="w-6 h-6" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-xl sm:text-2xl font-bold text-[#111418]">{item.title}</h2>
                <div className="mt-3 space-y-3 text-[15px] sm:text-base text-[#5E6470] leading-relaxed">
                  {item.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 1.5 Values + Thirukkural */}
      <section id="values" className="py-16 sm:py-20 lg:py-24 bg-[#111418] text-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <Reveal className="lg:col-span-6 space-y-5">
            <SectionHeading eyebrow={a.philosophy.eyebrow} title={a.philosophy.title} theme="dark" accentColor="red" />
            {a.philosophy.paragraphs.map((p) => (
              <p key={p} className="text-base sm:text-[17px] text-[#D9D9D4] leading-relaxed">
                {p}
              </p>
            ))}
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {a.philosophy.values.map((v, i) => (
                <li key={v} className="rounded-md bg-white/6 border border-white/12 p-4">
                  <span className="text-xs font-extrabold tabular-nums text-[#CE272C]">0{i + 1}</span>
                  <p className="mt-1 text-sm font-bold text-white leading-snug">{v}</p>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Featured Thirukkural, chosen by NGF */}
          <Reveal delay={0.08} className="lg:col-span-6">
            <figure className="relative rounded-lg bg-[#FAFAF8] text-[#111418] p-7 sm:p-9 overflow-hidden">
              <ScrollText className="absolute -right-6 -top-6 w-40 h-40 text-[#586BB0]/[0.07]" aria-hidden="true" />
              <blockquote lang="ta" className="relative text-[17px] sm:text-[19px] font-bold leading-loose">
                {a.philosophy.thirukkural.verse.map((line) => (
                  <p key={line} className="pl-5 -indent-5">{line}</p>
                ))}
              </blockquote>
              <figcaption className="relative mt-4 flex items-center gap-2.5 text-sm font-bold text-[#586BB0]">
                <span className="w-7 h-[2px] bg-[#CE272C]" aria-hidden="true" />
                <TamilText>{`திருக்குறள் – ${a.philosophy.thirukkural.number}`}</TamilText>
              </figcaption>
              <p className={`relative mt-6 text-lg leading-relaxed ${language === 'ta' ? '' : 'italic'}`}>{a.philosophy.thirukkural.meaning}</p>
              <p className="relative mt-5 pt-5 border-t border-[#E6E6E1] text-base text-[#5E6470] leading-relaxed">{a.philosophy.thirukkural.connection}</p>
              <p className="relative mt-5 text-base font-bold">
                {ORGANISATION_DATA.identityPhraseEnglish} – <TamilText>{ORGANISATION_DATA.identityPhraseTamil}</TamilText>
              </p>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* 1.6 Leadership */}
      {isShown('leaders') ? (
        <section id="leadership" className="scroll-mt-24 py-16 sm:py-20 lg:py-24 bg-[#FAFAF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="mb-10 sm:mb-12">
              <SectionHeading eyebrow={a.leadership.eyebrow} title={a.leadership.title} subtitle={a.leadership.intro} />
            </Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
              {a.leadership.people.map((person, idx) => (
                <Reveal key={person.name} delay={idx * 0.06} className="flex">
                  <article className="w-full overflow-hidden rounded-lg bg-white border border-[#E6E6E1] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                    <div className="relative aspect-[4/3] bg-gradient-to-br from-[#EEF0F7] via-[#FFFFFF] to-[#FBEAEA] flex items-center justify-center">
                      <div className="bg-editorial-grid absolute inset-0 opacity-60" aria-hidden="true" />
                      {person.photo ? (
                        <img src={person.photo} alt={person.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover object-[50%_25%]" />
                      ) : (
                        <span className="relative inline-flex items-center justify-center w-28 h-28 rounded-full bg-white border-4 border-[#586BB0] text-3xl font-extrabold text-[#586BB0] shadow-sm">
                          {person.initials}
                        </span>
                      )}
                      {!person.photo && !person.bio && (
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded bg-white/90 text-[10.5px] font-semibold text-[#5E6470]">
                          <UserRound className="w-3 h-3" aria-hidden="true" />
                          {c.common.pendingBadge}
                        </span>
                      )}
                    </div>
                    <div className="p-6 border-t-4 border-[#CE272C]">
                      <h3 className="text-lg sm:text-xl font-bold text-[#111418] leading-snug">{person.name}</h3>
                      <p className="mt-1 text-sm font-semibold text-[#586BB0]">{person.role}</p>
                      {person.bio ? (
                        <p className="mt-4 text-sm text-[#5E6470] leading-relaxed whitespace-pre-line">{person.bio}</p>
                      ) : (
                        !person.photo && <p className="mt-4 text-xs text-[#5E6470] leading-relaxed">{a.leadership.pendingNote}</p>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 1.7 Leaders who inspire change */}
      {isShown('inspire') ? (
        <section id="inspiring-leaders" className="py-16 sm:py-20 lg:py-24 bg-[#FFFFFF] border-y border-[#E6E6E1]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <Reveal className="lg:col-span-7 space-y-5">
              <SectionHeading eyebrow={a.inspire.eyebrow} title={a.inspire.title} accentColor="red" />
              {a.inspire.paragraphs.map((p) => (
                <p key={p} className="text-base sm:text-[17px] text-[#5E6470] leading-relaxed">
                  {p}
                </p>
              ))}
            </Reveal>
            <Reveal delay={0.08} className="lg:col-span-5 space-y-4">
              {a.inspire.categories.map((cat, i) => (
                <div key={cat} className="flex items-center gap-4 rounded-lg bg-white border border-[#E6E6E1] p-5">
                  <span
                    className={`inline-flex items-center justify-center w-12 h-12 rounded-full shrink-0 ${i === 0 ? 'bg-[#586BB0]' : 'bg-[#CE272C]'} text-white`}
                  >
                    <Sparkles className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <p className="text-base font-bold text-[#111418]">{cat}</p>
                </div>
              ))}
              <PendingNote>{a.inspire.pendingNote}</PendingNote>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Link to Impact & Transparency */}
      <section className="py-14 sm:py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 rounded-lg bg-white border border-[#E6E6E1] border-l-4 border-l-[#586BB0] p-7 sm:p-9">
            <div className="flex items-start gap-4">
              <ShieldCheck className="w-8 h-8 text-[#586BB0] shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#111418]">{a.transparency.title}</h2>
                <p className="mt-1.5 text-sm sm:text-base text-[#5E6470]">{a.transparency.text}</p>
              </div>
            </div>
            <LinkButton to="/impact-and-transparency" variant="primary" size="md" className="shrink-0 self-start md:self-auto">
              <span>{a.transparency.cta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          </Reveal>
        </div>
      </section>
    </>
  );
}
