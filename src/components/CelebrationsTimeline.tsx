import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import {
  CalendarPlus,
  Clock,
  Download,
  ExternalLink,
  MapPin,
  Navigation,
  Sparkles,
  X,
} from 'lucide-react';
import { weddingConfig, WeddingEvent } from '../config/weddingConfig';
import { downloadEventICS, getGoogleCalendarUrl } from '../lib/calendarUtils';
import { FloralDivider, LotusMark } from './Ornaments';
import {
  LotusScrollNode,
  ParallaxImageWindow,
  ScrubReveal,
} from './ScrollMotion';
import tilakImg from '../assets/event-tilak.jpg';
import haldiImg from '../assets/event-haldi.jpg';
import mehndiImg from '../assets/event-mehndi.jpg';
import sangeetImg from '../assets/event-sangeet.jpg';
import weddingImg from '../assets/event-wedding.jpg';

const IMAGE_MAP: Record<WeddingEvent['imageKey'], string> = {
  tilak: tilakImg,
  haldi: haldiImg,
  mehndi: mehndiImg,
  sangeet: sangeetImg,
  wedding: weddingImg,
};

export const CelebrationsTimeline: React.FC = () => {
  const [activeDay, setActiveDay] = useState<'all' | number>('all');
  const [detailEvent, setDetailEvent] = useState<WeddingEvent | null>(null);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 62%'],
  });
  // Live champagne-gold & berry thread that draws downward & smoothly un-draws upward on scroll!
  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    restDelta: 0.001,
  });

  // Escape key & scroll lock while event details modal is open
  useEffect(() => {
    if (!detailEvent) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailEvent(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [detailEvent]);

  // Dynamically derive Day Filter Tabs from weddingConfig.events (zero hardcoded dates!)
  const dayTabs = useMemo(() => {
    const dayMap = new Map<number, string>();
    weddingConfig.events.forEach((ev) => {
      if (!dayMap.has(ev.dayNumber)) {
        const dt = new Date(`${ev.dateISO}T00:00:00`);
        const short = Number.isNaN(dt.getTime())
          ? `Day ${ev.dayNumber}`
          : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        dayMap.set(ev.dayNumber, short);
      }
    });
    const tabs: Array<{ id: 'all' | number; label: string; shortLabel: string }> = [
      { id: 'all', label: 'All Events', shortLabel: 'All' },
    ];
    Array.from(dayMap.entries())
      .sort(([a], [b]) => a - b)
      .forEach(([dayNum, short]) => {
        tabs.push({
          id: dayNum,
          label: `Day ${dayNum} · ${short}`,
          shortLabel: short,
        });
      });
    return tabs;
  }, []);

  const filteredEvents =
    activeDay === 'all'
      ? weddingConfig.events
      : weddingConfig.events.filter((ev) => ev.dayNumber === activeDay);

  return (
    <section
      id="celebrations"
      className="relative overflow-x-clip bg-gradient-to-b from-[#F7ECF6] via-[#FCF8FC] to-[#F7ECF6] pt-14 sm:pt-20 pb-16 sm:pb-22 px-5 sm:px-8"
    >
      <div className="max-w-6xl mx-auto">
        <ScrubReveal yOffset={26} scaleFrom={0.97} className="text-center max-w-2xl mx-auto">
          <h2 className="font-serif font-normal text-[clamp(2.4rem,6.5vw,3.75rem)] leading-tight text-[#4A2B45]">
            The{' '}
            <span className="font-serif italic font-normal text-[#9E3276]">
              celebrations
            </span>
          </h2>
          <p className="mt-2 font-devanagari text-sm sm:text-base text-[#6E4D68]">
            हर शुभ रस्म, समय, स्थान एवं परिधान — एक ही जगह
          </p>
          <FloralDivider className="w-52 my-6" />

          {/* Smooth sliding pill Day Filter Tabs */}
          <div className="inline-flex max-w-full items-center gap-0.5 sm:gap-1 rounded-full border border-[#C69F76]/38 bg-white/75 backdrop-blur-md p-1 sm:p-1.5 shadow-[0_12px_30px_-18px_rgba(70,40,65,0.2)]">
            {dayTabs.map((tab) => {
              const isActive = activeDay === tab.id;
              return (
                <button
                  key={String(tab.id)}
                  type="button"
                  onClick={() => setActiveDay(tab.id)}
                  className={`relative whitespace-nowrap rounded-full px-3 sm:px-5 py-1.5 sm:py-2 font-serif text-[0.9rem] sm:text-base transition-colors ${
                    isActive ? 'text-white' : 'text-[#5C3D57] hover:text-[#9E3276]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="day-filter-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#8E2969] to-[#B04589] shadow-[0_6px_16px_-4px_rgba(142,41,105,0.5)]"
                    />
                  )}
                  <span className="relative z-10 sm:hidden">{tab.shortLabel}</span>
                  <span className="relative z-10 hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </ScrubReveal>

        {/* Alternating Editorial Timeline (Desktop) / Stacked Arched Cards (Phone) */}
        <div ref={timelineRef} className="relative mt-14 sm:mt-18">
          {/* Base faint track + Live Scroll-Drawn Gold & Berry Thread (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-1/2 top-4 bottom-4 -translate-x-1/2 w-[1.5px] bg-[#D8C1D6]/50"
          />
          <motion.div
            aria-hidden="true"
            style={{ scaleY: spineScaleY, transformOrigin: 'top center' }}
            className="hidden lg:block absolute left-1/2 top-4 bottom-4 -translate-x-1/2 w-[2px] bg-gradient-to-b from-[#C69F76] via-[#B4448A] to-[#8F2868] will-change-transform"
          />

          <div className="space-y-1 lg:space-y-16">
            <AnimatePresence mode="popLayout">
              {filteredEvents.map((event, idx) => {
                const isReversed = idx % 2 === 1;
                return (
                  <React.Fragment key={event.id}>
                  <motion.article
                    layout
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="relative group grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 lg:gap-14 items-center"
                  >
                    {/* Center Lotus Node that blooms & turns smoothly on scroll UP and DOWN */}
                    <div
                      aria-hidden="true"
                      className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
                    >
                      <LotusScrollNode className="h-11 w-11 rounded-full border border-[#C69F76]/75 bg-[#FCF8FC] flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(142,41,105,0.3)]">
                        <LotusMark className="w-5 h-5" />
                      </LotusScrollNode>
                    </div>

                    {/* Living Parallax Artwork Window */}
                    <div className={`relative ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}>
                      <ScrubReveal
                        yOffset={28}
                        xOffset={isReversed ? 26 : -26}
                        scaleFrom={0.95}
                      >
                        <div className="overflow-hidden rounded-t-[96px] rounded-b-3xl sm:rounded-t-[140px] lg:rounded-t-[160px] border border-[#C69F76]/45 bg-[#F6EDF7] p-2 shadow-[0_22px_50px_-28px_rgba(70,40,65,0.3)]">
                          <div className="relative aspect-[4/3] overflow-hidden rounded-t-[88px] rounded-b-[20px] sm:rounded-t-[132px] lg:rounded-t-[152px]">
                            <ParallaxImageWindow
                              src={IMAGE_MAP[event.imageKey]}
                              alt={event.title}
                              className="h-full w-full"
                              travel={6.5}
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3B1E36]/22 via-transparent to-transparent" />
                            <span className="absolute left-4 bottom-4 glass-pill rounded-full px-3.5 py-1 font-sans text-[0.62rem] tracking-[0.18em] uppercase text-[#5C2D50] font-medium">
                              {event.dayLabel}
                            </span>
                          </div>
                        </div>
                      </ScrubReveal>
                    </div>

                    {/* Event Details Card sliding in counter-direction */}
                    <div
                      className={`${isReversed ? 'lg:order-1 lg:text-right' : 'lg:order-2 lg:text-left'}`}
                    >
                      <ScrubReveal
                        yOffset={38}
                        xOffset={isReversed ? -24 : 24}
                        scaleFrom={0.95}
                      >
                        <div className="rounded-3xl border border-[#C69F76]/36 bg-white/84 backdrop-blur-sm p-6 sm:p-8 shadow-[0_18px_46px_-28px_rgba(70,40,65,0.24)] transition-all duration-300 group-hover:border-[#C69F76]/65">
                          <div
                            className={`flex items-baseline gap-2.5 flex-wrap ${
                              isReversed ? 'lg:justify-end' : 'lg:justify-start'
                            }`}
                          >
                            <span className="font-devanagari text-sm text-[#9E3276]/90">
                              {event.hindiTitle}
                            </span>
                            <span className="text-[#C69F76]">•</span>
                            <span className="font-sans text-[0.65rem] tracking-[0.18em] uppercase text-[#8B6D85]">
                              {event.displayDate}
                            </span>
                          </div>

                          <h3 className="mt-2 font-serif text-3xl sm:text-[2.2rem] leading-tight text-[#462841]">
                            {event.title}
                          </h3>

                          <p className="mt-1 font-devanagari text-[0.95rem] text-[#9E3276]">
                            {event.tagline}
                          </p>

                          <div
                            className={`mt-4 flex flex-wrap gap-2.5 text-[0.98rem] font-serif text-[#553650] ${
                              isReversed ? 'lg:justify-end' : 'lg:justify-start'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8ECF6] border border-[#E6CCE2] px-3.5 py-1">
                              <Clock className="w-3.5 h-3.5 text-[#9E3276]" />
                              <span>{event.timeRange}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F1E8] border border-[#E4D1B8] px-3.5 py-1">
                              <MapPin className="w-3.5 h-3.5 text-[#A67844]" />
                              <span>{event.venue}</span>
                            </span>
                          </div>

                          <p className="mt-4 font-devanagari text-[0.98rem] leading-[1.85] text-[#5F415B]">
                            {event.description}
                          </p>

                          <div
                            className={`mt-5 flex flex-wrap items-center gap-2.5 ${
                              isReversed ? 'lg:justify-end' : 'lg:justify-start'
                            }`}
                          >
                            <span className="font-sans text-[0.6rem] tracking-[0.18em] uppercase text-[#8B6D85]">
                              Attire <span className="font-devanagari tracking-normal normal-case text-[0.72rem]">· परिधान</span>:
                            </span>
                            <div className="flex items-center -space-x-1.5">
                              {event.swatches.map((swatch) => (
                                <span
                                  key={swatch.name}
                                  title={swatch.name}
                                  style={{ backgroundColor: swatch.hex }}
                                  className="h-5 w-5 rounded-full border-2 border-white ring-1 ring-[#B89CB0]/70 shadow-sm"
                                />
                              ))}
                            </div>
                            <span className="font-serif italic text-[0.98rem] text-[#6A4864]">
                              {event.dressCode}
                            </span>
                          </div>

                          <div
                            className={`mt-6 pt-5 border-t border-[#EEDDEC] flex flex-wrap items-center gap-2.5 ${
                              isReversed ? 'lg:justify-end' : 'lg:justify-start'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => downloadEventICS(event)}
                              className="btn-royal-sheen inline-flex items-center gap-1.5 rounded-full bg-[#922C6C] hover:bg-[#7A2259] text-white px-4 py-2 font-serif text-[0.96rem] transition-colors"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" />
                              <span>Add to Calendar</span>
                            </button>
                            <a
                              href={event.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#C69F76]/50 bg-white/80 hover:bg-[#FBF3F9] px-4 py-2 font-serif text-[0.96rem] text-[#4A2B45] transition-colors"
                            >
                              <Navigation className="w-3.5 h-3.5 text-[#9E3276]" />
                              <span>Directions</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => setDetailEvent(event)}
                              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-serif italic text-[0.96rem] text-[#7D265D] hover:underline decoration-[#C69F76]"
                            >
                              <span>Schedule details</span>
                            </button>
                          </div>
                        </div>
                      </ScrubReveal>
                    </div>
                  </motion.article>
                  {/* Delicate mobile/tablet scroll-blooming lotus divider connecting each celebration */}
                  {idx < filteredEvents.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="flex lg:hidden flex-col items-center justify-center py-5 sm:py-7"
                    >
                      <span className="h-6 w-px bg-gradient-to-b from-transparent via-[#C69F76]/65 to-[#B4448A]/55" />
                      <LotusScrollNode className="my-1.5 h-9 w-9 rounded-full border border-[#C69F76]/65 bg-[#FCF8FC] flex items-center justify-center shadow-[0_6px_16px_-6px_rgba(142,41,105,0.28)]">
                        <LotusMark className="w-4 h-4" />
                      </LotusScrollNode>
                      <span className="h-6 w-px bg-gradient-to-b from-[#B4448A]/55 via-[#C69F76]/65 to-transparent" />
                    </div>
                  )}
                  </React.Fragment>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Animated Event Details Modal */}
      <AnimatePresence>
        {detailEvent && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              onClick={() => setDetailEvent(null)}
              className="absolute inset-0 bg-[#3B2137]/48 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="event-modal-title"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#C69F76]/55 bg-[#FCF8FC] shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="relative h-52 w-full overflow-hidden">
                <img
                  src={IMAGE_MAP[detailEvent.imageKey]}
                  alt={detailEvent.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C1327]/84 via-[#3B1E36]/38 to-transparent" />
                <button
                  type="button"
                  onClick={() => setDetailEvent(null)}
                  aria-label="Close details"
                  className="absolute top-4 right-4 h-9 w-9 rounded-full bg-white/88 backdrop-blur-sm flex items-center justify-center text-[#4A2B45] hover:bg-white transition shadow-sm"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-4 left-6 right-6 text-white drop-shadow-[0_2px_10px_rgba(24,8,20,0.55)]">
                  <p className="font-devanagari text-sm opacity-90">{detailEvent.hindiTitle}</p>
                  <h3 id="event-modal-title" className="font-serif text-3xl leading-tight">
                    {detailEvent.title}
                  </h3>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[0.98rem] font-serif text-[#4E2E49]">
                  <div className="rounded-xl bg-[#F8ECF6] p-3">
                    <p className="font-sans text-[0.6rem] uppercase tracking-[0.18em] text-[#9E3276]">
                      When
                    </p>
                    <p className="mt-1 font-medium">{detailEvent.displayDate}</p>
                    <p className="text-sm text-[#6C4A66]">{detailEvent.timeRange}</p>
                  </div>
                  <div className="rounded-xl bg-[#F8F1E8] p-3">
                    <p className="font-sans text-[0.6rem] uppercase tracking-[0.18em] text-[#9F754C]">
                      Where
                    </p>
                    <p className="mt-1 font-medium">{detailEvent.venue}</p>
                    <p className="text-sm text-[#6C4A66]">{detailEvent.address}</p>
                  </div>
                </div>

                <div>
                  <p className="font-sans text-[0.62rem] tracking-[0.2em] uppercase text-[#8B6D85] mb-2">
                    Moments &amp; Highlights <span className="font-devanagari tracking-normal normal-case text-[0.72rem]">· मुख्य आकर्षण</span>
                  </p>
                  <ul className="space-y-2">
                    {detailEvent.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2.5 font-devanagari text-[0.98rem] text-[#4A2B45]">
                        <Sparkles className="w-3.5 h-3.5 text-[#9E3276] shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-sans text-[0.62rem] tracking-[0.2em] uppercase text-[#8B6D85] mb-2">
                    Attire Palette
                  </p>
                  <p className="font-serif italic text-base text-[#5D3C58] mb-2.5">
                    {detailEvent.dressCode}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {detailEvent.swatches.map((s) => (
                      <span key={s.name} className="inline-flex items-center gap-2 text-sm font-serif text-[#5B3C56]">
                        <span
                          className="h-5 w-5 rounded-full border border-[#B394AA] shadow-sm"
                          style={{ backgroundColor: s.hex }}
                        />
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#C69F76]/35 bg-white/80 p-3.5 font-devanagari text-[0.92rem] leading-relaxed text-[#61425C]">
                  {detailEvent.notes}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => downloadEventICS(detailEvent)}
                    className="btn-royal-sheen flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#922C6C] hover:bg-[#7A2259] text-white px-5 py-2.5 font-serif text-base"
                  >
                    <Download className="w-4 h-4" />
                    <span>Apple / Outlook (.ics)</span>
                  </button>
                  <a
                    href={getGoogleCalendarUrl(detailEvent)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[#C69F76]/55 px-5 py-2.5 font-serif text-base text-[#4A2B45] hover:bg-[#F7ECF7]"
                  >
                    <span>Google Calendar</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#9E3276]" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
