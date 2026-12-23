import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { weddingConfig } from './config/weddingConfig';
import { weddingAudio } from './lib/audioEngine';
import { OpeningCurtain } from './components/OpeningCurtain';
import { HeroSection } from './components/HeroSection';
import { BlessingsCountdown } from './components/BlessingsCountdown';
import { SaveTheDate } from './components/SaveTheDate';
import { CelebrationsTimeline } from './components/CelebrationsTimeline';
import { TravelAndVenue } from './components/TravelAndVenue';
import { ShareAndFooter } from './components/ShareAndFooter';
import { FloatingChrome } from './components/FloatingChrome';
import { FloatingPetals } from './components/FloatingPetals';
import { ScrollProgressGarland } from './components/ScrollMotion';

export function App() {
  const [curtainOpen, setCurtainOpen] = useState(true);
  const [curtainKey, setCurtainKey] = useState(0);
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [petalBurst, setPetalBurst] = useState(false);
  const [showFloatingChrome, setShowFloatingChrome] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  // Silky smooth inertia scrolling via Lenis (active once cover is open & motion allowed)
  useEffect(() => {
    if (curtainOpen) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [curtainOpen]);

  // Show persistent corner music/back-to-top/menu controls once scrolled past hero
  useEffect(() => {
    const onScroll = () => {
      setShowFloatingChrome(!curtainOpen && window.scrollY > window.innerHeight * 0.55);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [curtainOpen]);

  // Preload the wedding song quietly so it starts instantly on the bow tap
  useEffect(() => {
    weddingAudio.preload(weddingConfig.customMusicUrl);
  }, []);

  // Clean up burst timer on unmount
  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  const scrollToTarget = useCallback((target: string | number, immediate = false) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { immediate, duration: immediate ? 0 : 1.1 });
      return;
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
      return;
    }
    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  const triggerPetalBurst = useCallback((durationMs = 4200) => {
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    setPetalBurst(true);
    burstTimerRef.current = window.setTimeout(() => {
      setPetalBurst(false);
      burstTimerRef.current = null;
    }, durationMs);
  }, []);

  const handleStartOpen = useCallback(() => {
    weddingAudio.playRibbonChime();
    const started = weddingAudio.start(weddingConfig.customMusicUrl);
    setIsPlaying(started);
    setHeroRevealed(true);
    triggerPetalBurst(4200);
  }, [triggerPetalBurst]);

  const handleCurtainComplete = useCallback(() => {
    setCurtainOpen(false);
  }, []);

  const handleSkipOpening = useCallback(() => {
    setHeroRevealed(true);
    setCurtainOpen(false);
  }, []);

  const handleReplayOpening = useCallback(() => {
    // Jump cleanly to top *before* locking overflow so user never gets stuck mid-page
    scrollToTarget(0, true);
    setHeroRevealed(false);
    setCurtainKey((k) => k + 1);
    setCurtainOpen(true);
  }, [scrollToTarget]);

  const handleToggleMusic = useCallback(() => {
    const playing = weddingAudio.toggle(weddingConfig.customMusicUrl);
    setIsPlaying(playing);
  }, []);

  const handleExploreClick = useCallback(() => {
    scrollToTarget('#blessings');
  }, [scrollToTarget]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#FCF8FC] text-[#462841] overflow-x-clip">
        {/* Hairline rose-gold & berry progress ribbon with glowing pearl tip */}
        {!curtainOpen && <ScrollProgressGarland />}

        {/* Continuous drifting rose & wisteria petals reacting to scroll direction */}
        <FloatingPetals density={petalBurst ? 'burst' : 'subtle'} />

        {/* Interactive Couture Silk Ribbon Pull-Down Opening Curtain */}
        <OpeningCurtain
          key={curtainKey}
          isOpen={curtainOpen}
          onStartOpen={handleStartOpen}
          onComplete={handleCurtainComplete}
          onSkip={handleSkipOpening}
        />

        {/* Main Scrollable Wedding Invitation Experience */}
        <main>
          <HeroSection
            revealed={heroRevealed}
            isPlaying={isPlaying}
            onToggleMusic={handleToggleMusic}
            onReplayOpening={handleReplayOpening}
            onExploreClick={handleExploreClick}
          />
          <BlessingsCountdown />
          <SaveTheDate />
          <CelebrationsTimeline />
          <TravelAndVenue />
        </main>

        <ShareAndFooter onReplayOpening={handleReplayOpening} />

        {/* Floating corner Music, Back-to-Top & Menu controls once scrolled into invite */}
        <FloatingChrome
          visible={showFloatingChrome}
          isPlaying={isPlaying}
          onToggleMusic={handleToggleMusic}
          onReplayOpening={handleReplayOpening}
          onNavigate={scrollToTarget}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
