import { ArrowRight, ArrowUpRight, Building2, CheckCircle2, Handshake, HeartHandshake, Lightbulb, UserPlus, Users, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { ExternalLinkButton, LinkButton } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { PendingNote } from '../components/PendingNote';
import { Reveal } from '../components/Reveal';
import { ORGANISATION_DATA } from '../data/organisation';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { contactLink } from '../i18n/routes';

const WAY_ICONS: Record<string, LucideIcon> = {
  volunteer: UserPlus,
  expertise: Lightbulb,
  partner: Handshake,
  support: HeartHandshake,
  collaborate: Users,
};

interface WayBlockProps {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  paragraphs: readonly string[];
  tone?: 'light' | 'white' | 'dark';
  aside?: ReactNode;
  action: ReactNode;
}

function WayBlock({ id, number, eyebrow, title, paragraphs, tone = 'white', aside, action }: WayBlockProps) {
  const Icon = WAY_ICONS[id] ?? Users;
  const dark = tone === 'dark';
  const bg = dark ? 'bg-[#111418] text-[#FAFAF8]' : tone === 'light' ? 'bg-[#FFFFFF]' : 'bg-white';
  return (
    <Reveal className="h-full">
      <article
        id={id}
        aria-labelledby={`${id}-title`}
        className={`h-full scroll-mt-28 relative overflow-hidden rounded-lg border ${dark ? 'border-[#111418]' : 'border-[#E6E6E1]'} ${bg} p-6 sm:p-9 lg:p-12`}
      >
        <span
          className={`pointer-events-none select-none absolute -right-2 -top-6 text-[8rem] sm:text-[10rem] font-extrabold leading-none tabular-nums ${dark ? 'text-white/[0.05]' : 'text-[#586BB0]/[0.07]'}`}
          aria-hidden="true"
        >
          {number}
        </span>
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className={aside ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4 max-w-3xl'}>
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center justify-center w-11 h-11 rounded-full ${dark ? 'bg-[#CE272C]' : 'bg-[#586BB0]'} text-white`}>
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className={`text-xs font-bold uppercase tracking-[0.14em] ${dark ? 'text-[#B8C4EE]' : 'text-[#CE272C]'}`}>{eyebrow}</span>
            </div>
            <h2 id={`${id}-title`} className={`text-2xl sm:text-3xl lg:text-[2.2rem] font-bold leading-tight ${dark ? 'text-white' : 'text-[#111418]'}`}>
              {title}
            </h2>
            {paragraphs.map((p, i) => (
              <p
                key={p}
                className={`text-base sm:text-[17px] leading-relaxed ${i === 0 ? (dark ? 'text-white font-medium' : 'text-[#111418] font-medium') : dark ? 'text-[#D9D9D4]' : 'text-[#5E6470]'}`}
              >
                {p}
              </p>
            ))}
            <div className="pt-3">{action}</div>
          </div>
          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>
      </article>
    </Reveal>
  );
}

function ChipList({ items, tone = 'light' }: { items: readonly string[]; tone?: 'light' | 'dark' }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className={
            tone === 'dark'
              ? 'px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs sm:text-[13px] font-medium text-[#EEF0F7]'
              : 'px-3 py-1.5 rounded-full bg-[#EEF0F7] border border-[#586BB0]/20 text-xs sm:text-[13px] font-semibold text-[#111418]'
          }
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export function ChangePage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.change);
  const ch = c.change;
  const formUrl = ORGANISATION_DATA.volunteerFormUrl;

  return (
    <>
      <PageHeader eyebrow={ch.header.eyebrow} title={ch.header.title} lead={ch.header.lead}>
        <p className="text-base text-[#5E6470] leading-relaxed max-w-2xl">{ch.intro}</p>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-[#586BB0]">{ch.waysLabel}</p>
        <nav aria-label={ch.waysLabel} className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {ch.ways.map((way, i) => {
            const Icon = WAY_ICONS[way.id] ?? Users;
            return (
              <a
                key={way.id}
                href={`#${way.id}`}
                className="group flex items-center gap-2.5 px-3.5 py-3 rounded-md bg-white border border-[#E6E6E1] hover:border-[#586BB0] hover:bg-[#586BB0] transition-colors"
              >
                <span className="text-xs font-extrabold tabular-nums text-[#CE272C] group-hover:text-white">0{i + 1}</span>
                <Icon className="w-4 h-4 text-[#586BB0] group-hover:text-white" aria-hidden="true" />
                <span className="text-sm font-semibold text-[#111418] group-hover:text-white">{way.label}</span>
              </a>
            );
          })}
        </nav>
      </PageHeader>

      <section className="py-14 sm:py-18 lg:py-22 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          {/* 4.1 Volunteer */}
          <WayBlock
            id="volunteer"
            number="01"
            eyebrow={ch.volunteer.eyebrow}
            title={ch.volunteer.title}
            paragraphs={ch.volunteer.paragraphs}
            aside={
              <div className="space-y-5 rounded-lg bg-[#FFFFFF] border border-[#E6E6E1] p-5 sm:p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#586BB0] mb-3">{ch.volunteer.interestAreasLabel}</p>
                  <ul className="space-y-2">
                    {ch.volunteer.interestAreas.map((area) => (
                      <li key={area} className="flex items-start gap-2 text-sm font-medium text-[#111418]">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#586BB0] shrink-0" aria-hidden="true" />
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#586BB0] mb-3">{ch.volunteer.modesLabel}</p>
                  <ChipList items={ch.volunteer.modes} />
                </div>
              </div>
            }
            action={
              formUrl ? (
                <ExternalLinkButton href={formUrl} target="_blank" rel="noopener noreferrer" variant="primary" size="lg">
                  <span>{ch.volunteer.button}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </ExternalLinkButton>
              ) : (
                <div className="space-y-4">
                  <LinkButton to={contactLink('volunteer')} variant="primary" size="lg">
                    <span>{ch.volunteer.button}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </LinkButton>
                  <PendingNote>{ch.volunteer.formPendingNote}</PendingNote>
                </div>
              )
            }
          />

          {/* 4.2 Expertise */}
          <WayBlock
            id="expertise"
            number="02"
            tone="light"
            eyebrow={ch.expertise.eyebrow}
            title={ch.expertise.title}
            paragraphs={ch.expertise.paragraphs}
            aside={
              <div className="grid grid-cols-1 gap-2.5">
                {ch.expertise.modes.map((m, i) => (
                  <div key={m} className="flex items-center gap-3 rounded-md bg-white border border-[#E6E6E1] px-4 py-3">
                    <span className="text-xs font-extrabold tabular-nums text-[#CE272C]">0{i + 1}</span>
                    <span className="text-sm font-semibold text-[#111418]">{m}</span>
                  </div>
                ))}
              </div>
            }
            action={
              <LinkButton to={contactLink('expertise')} variant="primary" size="lg">
                <span>{ch.expertise.button}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
            }
          />

          {/* 4.3 Partner */}
          <WayBlock
            id="partner"
            number="03"
            tone="dark"
            eyebrow={ch.partner.eyebrow}
            title={ch.partner.title}
            paragraphs={[...ch.partner.paragraphs, ch.partner.closing]}
            aside={
              <div className="rounded-lg bg-white/6 border border-white/12 p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#B8C4EE] mb-4">{ch.partner.listLabel}</p>
                <ul className="grid grid-cols-1 gap-2.5">
                  {ch.partner.partners.map((p) => (
                    <li key={p} className="flex items-center gap-3 text-sm font-medium text-[#FAFAF8]">
                      <Building2 className="w-4 h-4 text-[#CE272C] shrink-0" aria-hidden="true" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            }
            action={
              <LinkButton to={contactLink('partnership')} variant="light" size="lg">
                <span>{ch.partner.button}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
            {/* 4.4 Support */}
            <WayBlock
              id="support"
              number="04"
              eyebrow={ch.support.eyebrow}
              title={ch.support.title}
              paragraphs={ch.support.paragraphs}
              action={
                <LinkButton to={contactLink('support')} variant="primary" size="lg">
                  <span>{ch.support.button}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </LinkButton>
              }
            />

            {/* 4.5 Collaborate */}
            <WayBlock
              id="collaborate"
              number="05"
              tone="light"
              eyebrow={ch.collaborate.eyebrow}
              title={ch.collaborate.title}
              paragraphs={ch.collaborate.paragraphs}
              action={
                <div className="space-y-5">
                  <ChipList items={ch.collaborate.areas} />
                  <LinkButton to={contactLink('collaboration')} variant="primary" size="lg">
                    <span>{ch.collaborate.button}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </LinkButton>
                </div>
              }
            />
          </div>
        </div>
      </section>
    </>
  );
}
