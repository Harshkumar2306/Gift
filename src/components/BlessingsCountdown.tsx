import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { FloralDivider, GaneshaEmblem, LotusMark } from './Ornaments';
import { FloralParallax, ScrubReveal } from './ScrollMotion';
import floralCorner from '../assets/floral-corner.png';
import coverDesktop from '../assets/cover-silk-desktop.jpg';
import coverMobile from '../assets/cover-silk-mobile.jpg';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calculateTimeLeft(targetISO: string): TimeLeft {
  const diff = new Date(targetISO).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

/** Ornate delicate gold corner bracket inside the book pages & cover */
const GoldCornerFlourish: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    className={`w-6 h-6 sm:w-7 sm:h-7 text-[#C69F76]/75 pointer-events-none ${className}`}
  >
    <path d="M2 34V10C2 5.58 5.58 2 10 2H34" stroke="currentColor" strokeWidth="1.2" />
    <path d="M6.5 26V12C6.5 8.96 8.96 6.5 12 6.5H26" stroke="currentColor" strokeWidth="0.7" opacity="0.75" />
    <circle cx="9.5" cy="9.5" r="1.5" fill="currentColor" opacity="0.85" />
  </svg>
);

export const BlessingsCountdown: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    calculateTimeLeft(weddingConfig.weddingDateISO)
  );
  // Optional manual toggle so users can also tap the cover to flip it open/closed
  const [manualToggle, setManualToggle] = useState<'auto' | 'open' | 'closed'>('auto');

  const bookStageRef = useRef<HTMLDivElement | null>(null);
  const mobileBookRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: bookStageRef,
    offset: ['start 92%', 'center 52%'],
  });
  const { scrollYProgress: mobileScrollProgress } = useScroll({
    target: mobileBookRef,
    offset: ['start 90%', 'center 52%'],
  });

  // Smooth spring-damped scroll progress (0 = closed book, 1 = wide open book)
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 24,
    mass: 0.45,
    restDelta: 0.001,
  });
  const smoothMobileScroll = useSpring(mobileScrollProgress, {
    stiffness: 95,
    damping: 24,
    mass: 0.45,
    restDelta: 0.001,
  });

  // Desktop 2-page physical hardcover book:
  // Closed state: cover rests squarely on top of the right page (zero left page sticking out!),
  //               book wrapper shifted -25% so the closed book sits dead-center.
  // Open state:   cover swings -180deg around the center spine, revealing the LEFT PAGE printed
  //               directly on its inside back face, while the book glides to 0% (dead-center spread!).
  const desktopCoverRotate = useTransform(smoothScroll, [0.06, 0.88], [0, -180]);
  const desktopBookShiftX = useTransform(smoothScroll, [0.06, 0.88], ['-25%', '0%']);
  const desktopBookTiltX = useTransform(smoothScroll, [0, 0.88], [8, 0]);
  const desktopBookScale = useTransform(smoothScroll, [0, 0.88], [0.94, 1]);
  const desktopPageShadowOpacity = useTransform(smoothScroll, [0.08, 0.55, 0.9], [0.46, 0.16, 0]);
  const spineOpacity = useTransform(smoothScroll, [0.35, 0.72], [0, 1]);

  // Mobile single-page booklet: front cover hinges cleanly from the left spine
  const mobileCoverRotate = useTransform(smoothMobileScroll, [0.05, 0.82], [0, -155]);
  const mobileCoverOpacity = useTransform(smoothMobileScroll, [0.54, 0.88], [1, 0]);
  const mobileBookTiltX = useTransform(smoothMobileScroll, [0, 0.82], [5, 0]);
  const mobileBookScale = useTransform(smoothMobileScroll, [0, 0.82], [0.96, 1]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(weddingConfig.weddingDateISO));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const units = [
    { label: 'Days', value: String(timeLeft.days).padStart(2, '0') },
    { label: 'Hours', value: String(timeLeft.hours).padStart(2, '0') },
    { label: 'Minutes', value: String(timeLeft.minutes).padStart(2, '0') },
    { label: 'Seconds', value: String(timeLeft.seconds).padStart(2, '0') },
  ];

  // Track whether mobile scroll-driven cover is open so invisible cover doesn't intercept taps
  const [mobileCoverInert, setMobileCoverInert] = useState(false);

  useEffect(() => {
    return smoothMobileScroll.on('change', (v) => {
      setMobileCoverInert(v > 0.72);
    });
  }, [smoothMobileScroll]);

  const isForcedOpen = manualToggle === 'open';
  const isForcedClosed = manualToggle === 'closed';

  const handleToggleCover = () => {
    setManualToggle((prev) => {
      if (prev === 'closed') return 'open';
      if (prev === 'open') return 'closed';
      // In auto scroll mode, flip opposite to current visible state
      const isDesktop = window.matchMedia('(min-width: 768px)').matches;
      const progress = isDesktop ? smoothScroll.get() : smoothMobileScroll.get();
      return progress > 0.5 ? 'closed' : 'open';
    });
  };

  return (
    <section
      id="blessings"
      className="relative overflow-x-clip bg-gradient-to-b from-[#FCF8FC] via-[#FAF3FA] to-[#FCF8FC] pt-18 sm:pt-24 pb-16 sm:pb-22 px-5 sm:px-8"
    >
      {/* Transparent watercolor floral corners drifting smoothly with scroll (tucked clear of tablet book edge!) */}
      <FloralParallax
        src={floralCorner}
        direction="top-right"
        intensity={40}
        className="absolute -top-2 -right-5 w-28 sm:-top-5 sm:-right-10 sm:w-44 lg:-right-8 lg:w-64 xl:w-72 opacity-60 sm:opacity-80 lg:opacity-85"
      />
      <FloralParallax
        src={floralCorner}
        direction="bottom-left"
        intensity={34}
        className="absolute -bottom-2 -left-5 w-28 sm:-bottom-5 sm:-left-10 sm:w-40 lg:-left-8 lg:w-56 xl:w-64 opacity-55 sm:opacity-70 lg:opacity-75"
        rotateClass="rotate-180"
      />

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        <ScrubReveal yOffset={18} scaleFrom={0.98}>
          <p className="font-devanagari text-sm sm:text-base tracking-[0.08em] text-[#7B5674]">
            {weddingConfig.familyHostLine}
          </p>
        </ScrubReveal>

        {/* ============================================================ */}
        {/* DESKTOP / TABLET (md+): TRUE 3D TWO-PAGE OPENING WEDDING BOOK */}
        {/* ============================================================ */}
        <div
          ref={bookStageRef}
          className="relative mt-8 sm:mt-10 mx-auto hidden md:block"
          style={{ perspective: '2400px' }}
        >
          <motion.div
            className="relative mx-auto w-full max-w-[920px] min-h-[510px] lg:min-h-[550px] flex will-change-transform"
            style={
              manualToggle === 'auto'
                ? { x: desktopBookShiftX, rotateX: desktopBookTiltX, scale: desktopBookScale }
                : undefined
            }
            animate={
              isForcedOpen
                ? { x: '0%', rotateX: 0, scale: 1 }
                : isForcedClosed
                  ? { x: '-25%', rotateX: 8, scale: 0.94 }
                  : undefined
            }
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Transparent left half spacer — the physical Left Page rides on the inside face of the cover! */}
            <div className="w-1/2 pointer-events-none" aria-hidden="true" />

            {/* RIGHT OPEN PAGE (stationary base directly beneath the closed front cover) */}
            <div className="book-paper-right book-gilded-edges-right relative w-1/2 rounded-r-[14px] border-y border-r border-[#C69F76]/55 p-6 lg:p-11 flex flex-col justify-between text-center overflow-hidden">
              <div className="pointer-events-none absolute inset-3.5 rounded-r-[8px] border border-[#C69F76]/40" />
              <GoldCornerFlourish className="absolute top-5 right-5 rotate-90" />
              <GoldCornerFlourish className="absolute bottom-5 right-5 rotate-180" />

              {/* Soft shadow cast onto right page while the cover lifts off */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#4A2342]/45 via-[#6C3B62]/14 to-transparent z-20"
                style={
                  manualToggle === 'auto'
                    ? { opacity: desktopPageShadowOpacity }
                    : undefined
                }
                animate={
                  isForcedOpen
                    ? { opacity: 0 }
                    : isForcedClosed
                      ? { opacity: 0.48 }
                      : undefined
                }
                transition={{ duration: 0.7 }}
              />

              <div className="relative z-10 flex flex-col items-center justify-center flex-1 gap-5">
                <LotusMark className="w-7 h-6" />

                <div className="w-full max-w-[300px] py-2">
                  <p className="font-sans text-[0.62rem] tracking-[0.24em] uppercase text-[#9E3276]">
                    The Bride <span className="font-devanagari tracking-normal normal-case text-[0.75rem]">· वधू</span>
                  </p>
                  <p className="mt-2 font-serif text-[1.9rem] lg:text-[2.2rem] text-[#462841] leading-tight">
                    {weddingConfig.bride.fullName}
                  </p>
                  <p className="mt-1.5 font-devanagari text-[0.84rem] lg:text-[0.9rem] text-[#6C4A66] [text-wrap:balance]">
                    {weddingConfig.bride.parents}
                  </p>
                </div>

                {/* Delicate ornate ampersand join */}
                <div className="flex items-center justify-center gap-3 w-48" aria-hidden="true">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C69F76]/75" />
                  <span className="font-script-display text-3xl text-[#A13679]">&amp;</span>
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C69F76]/75" />
                </div>

                <div className="w-full max-w-[300px] py-2">
                  <p className="font-sans text-[0.62rem] tracking-[0.24em] uppercase text-[#9E3276]">
                    The Groom <span className="font-devanagari tracking-normal normal-case text-[0.75rem]">· वर</span>
                  </p>
                  <p className="mt-2 font-serif text-[1.9rem] lg:text-[2.2rem] text-[#462841] leading-tight">
                    {weddingConfig.groom.fullName}
                  </p>
                  <p className="mt-1.5 font-devanagari text-[0.84rem] lg:text-[0.9rem] text-[#6C4A66] [text-wrap:balance]">
                    {weddingConfig.groom.parents}
                  </p>
                </div>

                <p className="mt-2 font-serif italic text-sm tracking-[0.14em] text-[#7A5471]">
                  {weddingConfig.displayDate} &middot; {weddingConfig.city}
                </p>
              </div>

              <p className="relative z-10 mt-5 font-serif italic text-xs tracking-[0.22em] text-[#8F6E87]">
                ✦ &nbsp; ii &nbsp; ✦
              </p>
            </div>

            {/* Subtle Stitched Vertical Book Spine Crease (fades cleanly in once book opens!) */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[16px] z-30"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(92,48,82,0.12) 40%, rgba(62,28,54,0.22) 50%, rgba(92,48,82,0.12) 60%, transparent 100%)',
                ...(manualToggle === 'auto' ? { opacity: spineOpacity } : {}),
              }}
              animate={
                isForcedOpen
                  ? { opacity: 1 }
                  : isForcedClosed
                    ? { opacity: 0 }
                    : undefined
              }
              transition={{ duration: 0.45 }}
            />

            {/* HINGED 3D FRONT COVER:
                Front face (0deg) = Lavender Embroidered Silk Hardcover
                Back face (180deg) = LEFT OPEN PAGE (`Cordial Invitation` / `Love & Togetherness` / Drop-cap note!) */}
            <motion.button
              type="button"
              onClick={handleToggleCover}
              aria-label="Open or close the wedding invitation book"
              className="preserve-3d absolute inset-y-0 left-1/2 w-1/2 z-40 focus:outline-none cursor-pointer will-change-transform"
              style={{
                transformOrigin: 'left center',
                ...(manualToggle === 'auto' ? { rotateY: desktopCoverRotate } : {}),
              }}
              animate={
                isForcedOpen
                  ? { rotateY: -180 }
                  : isForcedClosed
                    ? { rotateY: 0 }
                    : undefined
              }
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* OUTER FRONT COVER (0deg — embroidered lavender raw silk + gold foil embossed monogram) */}
              <div className="backface-hidden absolute inset-0 rounded-r-[16px] overflow-hidden border border-[#C69F76]/70 bg-[#E6D8F2] shadow-[18px_22px_48px_-18px_rgba(68,30,60,0.34)] flex flex-col items-center justify-between p-6 lg:p-9">
                <img
                  src={coverDesktop}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-92"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#F3E9FA]/55 via-[#EADCF5]/45 to-[#DFCBEF]/55" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[#7F5276]/28 via-[#C69F76]/20 to-transparent"
                />
                <div className="pointer-events-none absolute inset-4 rounded-r-[10px] border border-[#C69F76]/75" />
                <div className="pointer-events-none absolute inset-5.5 rounded-r-[8px] border border-[#C69F76]/45" />
                <GoldCornerFlourish className="absolute top-6 right-6 rotate-90" />
                <GoldCornerFlourish className="absolute bottom-6 right-6 rotate-180" />

                <div className="relative z-10 flex flex-col items-center pt-4">
                  <GaneshaEmblem className="w-10 h-9 text-[#643F5D]" />
                  <span className="mt-1.5 font-devanagari text-sm tracking-[0.08em] text-[#5F3C59]">
                    {weddingConfig.sacredTopText}
                  </span>
                </div>

                <div className="relative z-10 flex flex-col items-center">
                  <div className="wax-seal h-24 w-24 rounded-full flex items-center justify-center border-2 border-[#EED2E4]/60">
                    <div className="h-[82px] w-[82px] rounded-full border border-[#F8E2F0]/55 flex items-center justify-center">
                      <span className="font-script-display whitespace-nowrap text-[1.5rem] text-[#FFF8EF] drop-shadow-[0_1px_2px_rgba(68,12,47,0.6)]">
                        {weddingConfig.monogram}
                      </span>
                    </div>
                  </div>
                  <p className="mt-5 font-serif text-xl tracking-[0.12em] uppercase text-[#4E2C47]">
                    Our Invitation
                  </p>
                  <p className="mt-1 font-serif italic text-base text-[#785371]">
                    {weddingConfig.bride.firstName} &amp; {weddingConfig.groom.firstName}
                  </p>
                </div>

                <div className="relative z-10 pb-3 inline-flex items-center gap-2 font-serif italic text-sm text-[#6B4664]">
                  <BookOpen className="w-3.5 h-3.5 text-[#9E3276]" />
                  <span>Scroll or tap to open</span>
                </div>
              </div>

              {/* INSIDE LEFT PAGE (180deg — matching gilded edges & balanced tablet typography!) */}
              <div
                className="backface-hidden book-paper-left book-gilded-edges-left absolute inset-0 rounded-l-[14px] overflow-hidden border-y border-l border-[#C69F76]/55 p-6 lg:p-11 flex flex-col justify-between text-center"
                style={{ transform: 'rotateY(180deg)' }}
              >
                <div className="pointer-events-none absolute inset-3.5 rounded-l-[8px] border border-[#C69F76]/40" />
                <GoldCornerFlourish className="absolute top-5 left-5" />
                <GoldCornerFlourish className="absolute bottom-5 left-5 -rotate-90" />

                <div className="relative z-10 flex flex-col justify-center flex-1 px-1 lg:px-2">
                  <p className="font-devanagari text-xs tracking-[0.12em] text-[#9E3276]">
                    सादर आमंत्रण
                  </p>

                  <h2 className="mt-3 font-serif font-normal text-[1.75rem] lg:text-[2.6rem] leading-[1.12] text-[#4A2B45]">
                    A Celebration of{' '}
                    <span className="block font-script-display text-[#9E3276] text-[1.24em] font-normal mt-0.5 leading-[0.95] whitespace-nowrap">
                      Love &amp; Togetherness
                    </span>
                  </h2>

                  <FloralDivider className="w-36 lg:w-40 my-4 lg:my-5" />

                  <p className="font-devanagari text-[0.88rem] lg:text-[1.04rem] leading-[1.82] lg:leading-[1.9] text-[#553850] text-center [text-wrap:balance]">
                    {weddingConfig.welcomeNote}
                  </p>
                </div>

                <p className="relative z-10 mt-5 font-serif italic text-xs tracking-[0.22em] text-[#8F6E87]">
                  ✦ &nbsp; i &nbsp; ✦
                </p>
              </div>
            </motion.button>
          </motion.div>

          {/* Subtle Playful Open/Close Control Below Desktop Book */}
          <button
            type="button"
            onClick={() =>
              setManualToggle((prev) =>
                prev === 'auto' ? 'closed' : prev === 'closed' ? 'open' : 'closed'
              )
            }
            className="mt-7 inline-flex items-center gap-2 font-serif italic text-sm text-[#815A79] hover:text-[#9E3276] underline decoration-[#C69F76]/65 underline-offset-4 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {manualToggle === 'closed' ? 'Open invitation book' : 'Replay book opening'}
            </span>
          </button>
        </div>

        {/* ============================================================ */}
        {/* MOBILE (< 768px): 3D FOLDING HEIRLOOM INVITATION BOOKLET     */}
        {/* ============================================================ */}
        <div
          ref={mobileBookRef}
          className="relative mt-7 mx-auto md:hidden max-w-[360px]"
          style={{ perspective: '1800px' }}
        >
          <motion.div
            className="relative will-change-transform"
            style={
              manualToggle === 'auto'
                ? { rotateX: mobileBookTiltX, scale: mobileBookScale }
                : undefined
            }
            animate={
              isForcedOpen
                ? { rotateX: 0, scale: 1 }
                : isForcedClosed
                  ? { rotateX: 6, scale: 0.96 }
                  : undefined
            }
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* OPEN INSIDE PAGE (always cleanly readable once cover swings left) */}
            <div className="book-paper-single book-gilded-edges-bottom relative rounded-r-[16px] rounded-l-[8px] border border-[#C69F76]/55 px-6 py-9 text-center">
              <div className="pointer-events-none absolute inset-2.5 rounded-r-[10px] rounded-l-[5px] border border-[#C69F76]/38" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#8E5B84]/18 to-transparent rounded-l-[8px]"
              />
              <GoldCornerFlourish className="absolute top-3.5 left-3.5 w-5 h-5" />
              <GoldCornerFlourish className="absolute top-3.5 right-3.5 w-5 h-5 rotate-90" />
              <GoldCornerFlourish className="absolute bottom-3.5 left-3.5 w-5 h-5 -rotate-90" />
              <GoldCornerFlourish className="absolute bottom-3.5 right-3.5 w-5 h-5 rotate-180" />

              <div className="relative z-10">
                <p className="font-devanagari text-xs tracking-[0.12em] text-[#9E3276]">
                  सादर आमंत्रण
                </p>

                <h2 className="mt-2.5 font-serif font-normal text-[1.9rem] leading-[1.14] text-[#4A2B45]">
                  A Celebration of{' '}
                  <span className="block font-script-display text-[#9E3276] text-[1.22em] font-normal leading-[0.98] mt-0.5">
                    Love &amp; Togetherness
                  </span>
                </h2>

                <FloralDivider className="w-36 my-4" />

                <p className="font-devanagari text-[0.92rem] leading-[1.82] text-[#553850] [text-wrap:balance]">
                  {weddingConfig.welcomeNote}
                </p>

                <div className="my-6 pt-5 border-t border-[#E6D1E2] space-y-4">
                  <div>
                    <p className="font-sans text-[0.58rem] tracking-[0.22em] uppercase text-[#9E3276]">
                      The Bride <span className="font-devanagari tracking-normal normal-case text-[0.7rem]">· वधू</span>
                    </p>
                    <p className="mt-1 font-serif text-[1.55rem] text-[#462841] leading-tight">
                      {weddingConfig.bride.fullName}
                    </p>
                    <p className="mt-0.5 font-devanagari text-[0.84rem] text-[#6C4A66] [text-wrap:balance]">
                      {weddingConfig.bride.parents}
                    </p>
                  </div>

                  <span className="block font-script-display text-2xl text-[#A13679] leading-none">
                    &amp;
                  </span>

                  <div>
                    <p className="font-sans text-[0.58rem] tracking-[0.22em] uppercase text-[#9E3276]">
                      The Groom <span className="font-devanagari tracking-normal normal-case text-[0.7rem]">· वर</span>
                    </p>
                    <p className="mt-1 font-serif text-[1.55rem] text-[#462841] leading-tight">
                      {weddingConfig.groom.fullName}
                    </p>
                    <p className="mt-0.5 font-devanagari text-[0.84rem] text-[#6C4A66] [text-wrap:balance]">
                      {weddingConfig.groom.parents}
                    </p>
                  </div>
                </div>

                <LotusMark className="w-5 h-4 mx-auto opacity-85" />
              </div>
            </div>

            {/* MOBILE 3D HINGED FRONT COVER */}
            <motion.button
              type="button"
              onClick={handleToggleCover}
              aria-label="Tap to open the wedding invitation booklet"
              className="preserve-3d backface-hidden absolute inset-0 z-20 rounded-r-[16px] rounded-l-[8px] overflow-hidden border border-[#C69F76]/70 bg-[#E6D8F2] shadow-[12px_20px_42px_-16px_rgba(68,30,60,0.34)] flex flex-col items-center justify-between p-7 will-change-transform"
              style={{
                transformOrigin: 'left center',
                pointerEvents: manualToggle === 'open' || (manualToggle === 'auto' && mobileCoverInert) ? 'none' : 'auto',
                ...(manualToggle === 'auto'
                  ? { rotateY: mobileCoverRotate, opacity: mobileCoverOpacity }
                  : {}),
              }}
              animate={
                isForcedOpen
                  ? { rotateY: -162, opacity: 0 }
                  : isForcedClosed
                    ? { rotateY: 0, opacity: 1 }
                    : undefined
              }
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            >
              <img
                src={coverMobile}
                alt=""
                className="absolute inset-0 h-full w-full object-cover object-center opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#F5ECFB]/60 via-[#EADCF5]/48 to-[#E1CEEF]/62" />
              <div className="pointer-events-none absolute inset-3 rounded-r-[10px] rounded-l-[5px] border border-[#C69F76]/70" />

              <div className="relative z-10 flex flex-col items-center pt-4">
                <GaneshaEmblem className="w-9 h-8 text-[#643F5D]" />
                <span className="mt-1 font-devanagari text-xs tracking-[0.08em] text-[#5F3C59]">
                  {weddingConfig.sacredTopText}
                </span>
              </div>

              <div className="relative z-10 flex flex-col items-center">
                <div className="wax-seal h-20 w-20 rounded-full flex items-center justify-center border-2 border-[#EED2E4]/60">
                  <div className="h-[68px] w-[68px] rounded-full border border-[#F8E2F0]/55 flex items-center justify-center">
                    <span className="font-script-display whitespace-nowrap text-[1.35rem] text-[#FFF8EF]">
                      {weddingConfig.monogram}
                    </span>
                  </div>
                </div>
                <p className="mt-4 font-serif text-lg tracking-[0.14em] uppercase text-[#4E2C47]">
                  Our Invitation
                </p>
                <p className="mt-1 font-serif italic text-base text-[#785371]">
                  {weddingConfig.bride.firstName} &amp; {weddingConfig.groom.firstName}
                </p>
              </div>

              <div className="relative z-10 pb-2 inline-flex items-center gap-1.5 font-serif italic text-sm text-[#6B4664]">
                <BookOpen className="w-3.5 h-3.5 text-[#9E3276]" />
                <span>Scroll or tap to open</span>
              </div>
            </motion.button>
          </motion.div>

          <button
            type="button"
            onClick={() =>
              setManualToggle((prev) =>
                prev === 'auto' ? 'closed' : prev === 'closed' ? 'open' : 'closed'
              )
            }
            className="mt-5 inline-flex items-center gap-1.5 font-serif italic text-sm text-[#815A79] underline decoration-[#C69F76]/65 underline-offset-4"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {manualToggle === 'closed' ? 'Open booklet' : 'Replay booklet opening'}
            </span>
          </button>
        </div>

        {/* Live Arched Countdown with subtle staggered scroll wave */}
        <div className="mt-16 sm:mt-20">
          <ScrubReveal yOffset={18} scaleFrom={0.97}>
            <p className="font-devanagari text-base sm:text-lg text-[#785371] mb-6">
              {timeLeft.isPast
                ? 'शुभ विवाह संपन्न · सदा खुश रहें'
                : 'शुभ मुहूर्त एवं सात फेरों तक शेष समय'}
            </p>
          </ScrubReveal>

          <div className="grid grid-cols-4 gap-2.5 sm:gap-5 max-w-xl mx-auto">
            {units.map((unit, idx) => (
              <ScrubReveal key={unit.label} yOffset={20 + idx * 9} scaleFrom={0.93}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="relative flex flex-col items-center justify-center rounded-t-full rounded-b-2xl border border-[#C69F76]/50 bg-gradient-to-b from-white/88 to-[#F8EEF6]/88 px-2 py-5 sm:py-7 shadow-[0_14px_34px_-20px_rgba(92,40,78,0.28)]"
                >
                  <div className="relative w-full h-[1.26em] font-serif tabular-nums text-[clamp(1.65rem,5vw,2.75rem)] leading-none text-[#8F2A6A] font-medium flex items-center justify-center overflow-hidden">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={unit.value}
                        initial={{ y: '68%', opacity: 0 }}
                        animate={{ y: '0%', opacity: 1 }}
                        exit={{ y: '-68%', opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="inline-block will-change-transform"
                      >
                        {unit.value}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <span className="mt-2 font-sans text-[0.58rem] sm:text-[0.66rem] tracking-[0.2em] uppercase text-[#755370]">
                    {unit.label}
                  </span>
                </motion.div>
              </ScrubReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
