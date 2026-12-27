import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { canJoin, eventDates, eventTime, photoUrl, pick, type SiteEvent } from '../data/siteContent';
import { useLanguage } from '../i18n/LanguageContext';
import { joinLink } from '../i18n/routes';
import { LinkButton } from './Button';

/** When and where an event is. */
export function EventFacts({ event }: { event: SiteEvent }) {
  const { language } = useLanguage();
  const place = pick(event.place, language);
  const facts = [
    { icon: CalendarDays, text: eventDates(event, language), lang: undefined },
    { icon: Clock, text: eventTime(event, language), lang: undefined },
    { icon: MapPin, text: place.text, lang: place.lang },
  ].filter((f) => f.text);
  return (
    <ul className="space-y-1.5 text-sm font-medium text-[#111418]">
      {facts.map(({ icon: Icon, text, lang }) => (
        <li key={text} lang={lang} className="flex items-start gap-2">
          <Icon className="w-4 h-4 mt-0.5 text-[#586BB0] shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words">{text}</span>
        </li>
      ))}
    </ul>
  );
}

export function EventCard({ event }: { event: SiteEvent }) {
  const { c, language } = useLanguage();
  const title = pick(event.title, language);
  const body = pick(event.body, language);
  const alt = event.photo ? pick(event.photo.alt, language) : null;

  return (
    <li id={`event-${event.id}`} className="scroll-mt-28 flex flex-col overflow-hidden rounded-md border border-[#E6E6E1] bg-[#FAFAF8]">
      {event.photo ? (
        <img src={photoUrl(event.photo)} alt={alt?.text ?? ''} lang={alt?.lang} width={event.photo.w} height={event.photo.h} loading="lazy" className="w-full aspect-[4/3] object-cover block" />
      ) : null}
      <div className="flex flex-col flex-1 p-5 sm:p-6">
        <h3 lang={title.lang} className="text-lg sm:text-xl font-bold text-[#111418] leading-snug break-words">
          {title.text}
        </h3>
        <div className="mt-3">
          <EventFacts event={event} />
        </div>
        {body.text ? (
          <div lang={body.lang} className="mt-3 space-y-3 text-[15px] text-[#5E6470] leading-relaxed break-words">
            {body.text.split(/\n\s*\n/).map((p, i) => (
              <p key={i} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>
        ) : null}
        {canJoin(event) ? (
          <div className="mt-auto pt-5">
            <LinkButton to={joinLink(event.id)} size="md" className="w-full sm:w-auto" aria-label={`${c.events.join}: ${title.text}`}>
              <span>{c.events.join}</span>
            </LinkButton>
          </div>
        ) : null}
      </div>
    </li>
  );
}
