import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useTransform } from 'framer-motion';
import { CalendarPlus, ChevronDown, Download, ExternalLink, Heart } from 'lucide-react';
import { weddingConfig, WeddingEvent } from '../config/weddingConfig';
import { downloadAllEventsICS, getGoogleCalendarUrl } from '../lib/calendarUtils';
import { FloralParallax, ScrubReveal, useSmoothProgress } from './ScrollMotion';
import floralCorner from '../assets/floral-corner.png';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const SaveTheDate: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<number>(weddingConfig.weddingDayNumber);
  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const cardProgress = useSmoothProgress(cardRef, ['start end', 'end start']);

  // Close Add to Calendar menu on outside click or Escape key
  useEffect(() => {
    if (!calendarMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCalendarMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCalendarMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [calendarMenuOpen]);

  // Bidirectional scroll-linked arch halo drawing, wax seal turn & subtle float
  const haloPath = useTransform(cardProgress, [0.06, 0.36, 0.9], [0, 1, 1]);
  const sealRotate = useTransform(cardProgress, [0, 0.45, 1], [-16, 0, 14]);
  const sealScale = useTransform(cardProgress, [0.05, 0.4, 0.9], [0.84, 1.04, 0.95]);
  const cardY = useTransform(cardProgress, [0, 0.45, 1], [34, 0, -24]);

  const monthName = MONTH_NAMES[weddingConfig.weddingMonthIndex];

  const { cells, eventsByDay } = useMemo(() => {
    const year = weddingConfig.weddingYear;
    const month = weddingConfig.weddingMonthIndex;
    const firstWeekday = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const arr: Array<number | null> = [];
    for (let i = 0; i < firstWeekday; i++) arr.push(null);
    for (let d = 1; d <= totalDays; d++) arr.push(d);
    while (arr.length % 7 !== 0) arr.push(null);

    const map = new Map<number, WeddingEvent[]>();
    weddingConfig.events.forEach((ev) => {
      const [y, m, d] = ev.dateISO.split('-').map(Number);
      if (y === year && m - 1 === month) {
        const list = map.get(d) ?? [];
        list.push(ev);
        map.set(d, list);
      }
    });

    return { cells: arr, eventsByDay: map };
  }, []);

  const selectedEvents = eventsByDay.get(selectedDay) ?? [];

  return (
    <section
      id="save-the-date"
      className="relative z-20 overflow-x-clip bg-gradient-to-b from-[#FCF8FC] via-[#FAF1F8] to-[#F7ECF6] py-20 sm:py-28 pb-28 sm:pb-32 px-5 sm:px-8"
    >
      {/* Transparent watercolor floral corners hugging the edges cleanly on phone & desktop */}
      <FloralParallax
        src={floralCorner}
        direction="top-right"
        intensity={38}
        className="absolute -top-2 -right-5 w-28 sm:top-2 sm:-right-8 sm:w-52 md:w-60 opacity-65 sm:opacity-85"
      />
      <FloralParallax
        src={floralCorner}
        direction="bottom-left"
        intensity={32}
        className="absolute -bottom-2 -left-5 w-24 sm:bottom-2 sm:-left-8 sm:w-44 md:w-52 opacity-55 sm:opacity-75"
        rotateClass="rotate-180"
      />

      <div className="relative z-10 max-w-xl mx-auto text-center">
        <ScrubReveal yOffset={24} scaleFrom={0.97}>
          <h2 className="font-serif font-normal text-[clamp(2.4rem,6.5vw,3.6rem)] leading-tight text-[#4A2B45]">
            Save the{' '}
            <span className="font-serif italic font-normal text-[#9E3276]">date</span>
          </h2>

          <p className="mt-2 font-devanagari text-sm sm:text-base text-[#75526F]">
            शुभ तिथि पर टैप कर कार्यक्रम देखें
          </p>
        </ScrubReveal>

        {/* Iconic Arched Double-Lined Calendar Card with Scroll-Linked Wax Seal */}
        <motion.div
          ref={cardRef}
          style={{ y: cardY }}
          className="relative mt-16 sm:mt-20 mx-auto max-w-[410px] will-change-transform"
        >
          {/* True dotted halo arch revealed smoothly forward & backward via SVG mask */}
          <svg
            viewBox="0 0 260 66"
            className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 w-[230px] sm:w-[260px] h-auto text-[#C69F76]/85"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <mask id="arch-halo-reveal">
                <motion.path
                  d="M12 62 C38 8 222 8 248 62"
                  stroke="#FFFFFF"
                  strokeWidth="8"
                  strokeLinecap="round"
                  style={{ pathLength: haloPath }}
                />
              </mask>
            </defs>
            <path
              d="M12 62 C38 8 222 8 248 62"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeDasharray="1.8 7.4"
              strokeLinecap="round"
              mask="url(#arch-halo-reveal)"
            />
          </svg>

          {/* 3D Embossed Berry Wax Seal turning gently as you scroll up or down */}
          <motion.div
            style={{ rotate: sealRotate, scale: sealScale }}
            className="wax-seal absolute -top-9 left-1/2 -translate-x-1/2 z-20 h-[72px] w-[72px] sm:h-[80px] sm:w-[80px] rounded-full flex items-center justify-center border-2 border-[#E6B8D6]/45 will-change-transform"
          >
            <div className="h-[58px] w-[58px] sm:h-[64px] sm:w-[64px] rounded-full border border-[#F5D6EA]/55 flex items-center justify-center">
              <span className="font-script-display whitespace-nowrap text-[1.18rem] sm:text-[1.32rem] text-white/95 tracking-wide drop-shadow-[0_1px_2px_rgba(68,12,47,0.6)]">
                {weddingConfig.monogram}
              </span>
            </div>
          </motion.div>

          {/* Double-lined Arch Card */}
          <div className="arch-card-frame pt-16 sm:pt-20 pb-8 sm:pb-10 px-5 sm:px-8">
            <div className="flex items-baseline justify-center gap-2.5 mb-6">
              <span className="font-script-display text-[2.4rem] sm:text-[2.75rem] text-[#9E3276] leading-none">
                {monthName}
              </span>
              <span className="font-serif text-xl sm:text-2xl tracking-[0.06em] text-[#5C3D57]">
                {weddingConfig.weddingYear}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-y-1 mb-2">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="font-serif text-xs sm:text-sm font-medium tracking-wider text-[#8C6E86] py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-2 gap-x-1">
              {cells.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="h-9 sm:h-10" />;
                }
                const dayEvents = eventsByDay.get(day);
                const isWeddingDay = day === weddingConfig.weddingDayNumber;
                const hasEvents = Boolean(dayEvents && dayEvents.length > 0);
                const isSelected = selectedDay === day && hasEvents;

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={!hasEvents}
                    onClick={() => hasEvents && setSelectedDay(day)}
                    aria-label={
                      hasEvents
                        ? `${monthName} ${day}: ${dayEvents!.map((e) => e.title).join(', ')}`
                        : `${monthName} ${day}`
                    }
                    className={`relative mx-auto h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center font-serif text-[1.02rem] sm:text-[1.1rem] transition-all duration-300 ${
                      isWeddingDay
                        ? 'text-white font-semibold'
                        : hasEvents
                          ? isSelected
                            ? 'bg-[#E9D1EB] text-[#6E1F52] font-semibold ring-1 ring-[#9E3276]/50'
                            : 'text-[#5A2D4F] font-medium hover:bg-[#F3E2F4]'
                          : 'text-[#6D5268]/85 cursor-default'
                    }`}
                  >
                    {isWeddingDay && (
                      <>
                        <motion.span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-gradient-to-br from-[#BD4E93] to-[#8C2666] shadow-[0_6px_14px_-3px_rgba(140,38,102,0.55)]"
                          animate={{ scale: [1, 1.08, 1] }}
                          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                        />
                        <motion.span
                          aria-hidden="true"
                          className="absolute -inset-1 rounded-full border border-[#9E3276]/45"
                          animate={{ opacity: [0.65, 0, 0.65], scale: [1, 1.28, 1] }}
                          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                        />
                      </>
                    )}
                    <span className="relative z-10">{day}</span>
                    {hasEvents && !isWeddingDay && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 h-1 w-1 rounded-full bg-[#B45390]"
                      />
                    )}
                    {isWeddingDay && (
                      <Heart
                        aria-hidden="true"
                        className="absolute -top-1 -right-1 w-3 h-3 text-[#C9488C] fill-[#E882B6]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {selectedEvents.length > 0 && (
                <motion.div
                  key={selectedDay}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  className="mt-6 pt-5 border-t border-[#C69F76]/30 text-left space-y-2"
                >
                  <p className="font-sans text-[0.62rem] tracking-[0.22em] uppercase text-[#9E3276] text-center">
                    {monthName} {selectedDay}, {weddingConfig.weddingYear}
                  </p>
                  {selectedEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-white/75 border border-[#E5CFE8]/80 px-3.5 py-2"
                    >
                      <div className="min-w-0">
                        <p className="font-serif font-semibold text-[1.02rem] text-[#462841] truncate">
                          {ev.title}
                        </p>
                        <p className="font-serif italic text-xs text-[#795773] truncate">
                          {ev.venue}
                        </p>
                      </div>
                      <span className="font-sans text-[0.66rem] whitespace-nowrap text-[#8E2B69] font-medium bg-[#F7E8F5] px-2.5 py-1 rounded-full">
                        {ev.timeRange.split(/[–-]/)[0].trim()}
                      </span>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            {/* Subtle Legend so guests immediately recognize clickable dates */}
            <div className="mt-5 flex items-center justify-center gap-4 text-[0.72rem] font-devanagari text-[#7E5D78]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B45390]" aria-hidden="true" />
                <span>उत्सव दिवस</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="w-3 h-3 text-[#C9488C] fill-[#E882B6]" aria-hidden="true" />
                <span>शुभ विवाह</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Add to Calendar dropdown */}
        <div ref={dropdownRef} className="relative mt-7 inline-block">
          <button
            type="button"
            onClick={() => setCalendarMenuOpen((v) => !v)}
            className="inline-flex items-center gap-2 font-serif text-lg text-[#7D265D] underline decoration-[#C69F76] underline-offset-4 hover:text-[#9E3276] transition-colors px-4 py-2 rounded-full hover:bg-white/60"
          >
            <CalendarPlus className="w-4 h-4 text-[#9E3276]" />
            <span>Add to calendar</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-300 ${calendarMenuOpen ? 'rotate-180' : ''}`}
            />
          </button>

          <AnimatePresence>
            {calendarMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                className="absolute left-1/2 -translate-x-1/2 mt-2 w-72 rounded-2xl border border-[#C69F76]/45 bg-white/98 backdrop-blur-md p-2 shadow-[0_24px_52px_-16px_rgba(70,40,65,0.32)] z-40"
              >
                <a
                  href={getGoogleCalendarUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setCalendarMenuOpen(false)}
                  className="flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-serif text-[#462841] hover:bg-[#F7ECF7] transition-colors"
                >
                  <span>Google Calendar</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#9E3276]" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    downloadAllEventsICS();
                    setCalendarMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-serif text-[#462841] hover:bg-[#F7ECF7] transition-colors text-left"
                >
                  <span>Apple / Outlook (.ics — All {weddingConfig.events.length} Events)</span>
                  <Download className="w-3.5 h-3.5 text-[#9E3276]" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
