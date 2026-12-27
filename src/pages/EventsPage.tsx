import { CalendarCheck, CalendarClock, CalendarDays } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { LinkButton } from '../components/Button';
import { EventCard } from '../components/EventCard';
import { PageHeader } from '../components/PageHeader';
import { PendingNote } from '../components/PendingNote';
import { Reveal } from '../components/Reveal';
import { canJoin, eventsIn, findEvent, type EventGroup } from '../data/siteContent';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { EventJoinForm } from '../sections/EventJoinForm';

const LOOK: Record<EventGroup, { icon: typeof CalendarDays; accent: string }> = {
  upcoming: { icon: CalendarDays, accent: '#586BB0' },
  ongoing: { icon: CalendarClock, accent: '#CE272C' },
  past: { icon: CalendarCheck, accent: '#111418' },
};

export function EventsPage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.events);
  const ev = c.events;
  /** A "Join" button leads to this page with ?join=<event>, so the link can also be shared. */
  const wanted = useSearchParams()[0].get('join');
  const chosen = wanted ? findEvent(wanted) : undefined;

  return (
    <>
      <PageHeader eyebrow={ev.header.eyebrow} title={ev.header.title} lead={ev.header.lead}>
        <nav aria-label={ev.header.eyebrow} className="flex flex-wrap gap-2.5">
          {ev.groups.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="px-3.5 py-2 rounded-full bg-white border border-[#E6E6E1] text-sm font-semibold text-[#111418] hover:border-[#586BB0] hover:text-[#586BB0] transition-colors"
            >
              {g.title}
            </a>
          ))}
        </nav>
      </PageHeader>

      {wanted ? (
        <section id="join-event" className="scroll-mt-28 py-14 sm:py-18 bg-[#EEF0F7] border-b border-[#E6E6E1]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            {chosen && canJoin(chosen) ? <EventJoinForm key={chosen.id} event={chosen} /> : <PendingNote>{ev.closed}</PendingNote>}
            <LinkButton to="/events" variant="ghost" size="sm">
              <span>{ev.allEvents}</span>
            </LinkButton>
          </div>
        </section>
      ) : null}

      <section className="py-14 sm:py-18 lg:py-22 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 lg:space-y-8">
          {ev.groups.map((g) => {
            const { icon: Icon, accent } = LOOK[g.id as EventGroup];
            const events = eventsIn(g.id as EventGroup);
            return (
              <Reveal key={g.id}>
                <section
                  id={g.id}
                  aria-labelledby={`${g.id}-title`}
                  className="scroll-mt-28 rounded-lg bg-white border border-[#E6E6E1] p-6 sm:p-8 lg:p-10"
                  style={{ borderTop: `4px solid ${accent}` }}
                >
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center justify-center w-12 h-12 rounded-full text-white shrink-0" style={{ backgroundColor: accent }}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 id={`${g.id}-title`} className="text-xl sm:text-2xl font-bold text-[#111418]">
                        {g.title}
                      </h2>
                      <p className="mt-0.5 text-[15px] text-[#5E6470] leading-relaxed">{g.text}</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    {events.length ? (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {events.map((e) => (
                          <EventCard key={e.id} event={e} />
                        ))}
                      </ul>
                    ) : (
                      <PendingNote>{g.emptyNote}</PendingNote>
                    )}
                  </div>
                </section>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
