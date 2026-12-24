import React, { useState } from 'react';
import {
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Navigation,
  Wind,
} from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { copyTextSafely } from '../lib/calendarUtils';
import { FloralDivider } from './Ornaments';
import { FloralParallax, ParallaxImageWindow, ScrubReveal } from './ScrollMotion';
import venueSavoy from '../assets/venue-savoy.jpg';
import floralCorner from '../assets/floral-corner.png';

export const TravelAndVenue: React.FC = () => {
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyPhone = async () => {
    const ok = await copyTextSafely(weddingConfig.conciergePhoneDisplay);
    if (ok) {
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2400);
    }
  };

  return (
    <section
      id="venue"
      className="relative overflow-x-clip bg-gradient-to-b from-[#F7ECF6] via-[#FCF8FC] to-[#F5EAF6] pt-16 sm:pt-22 pb-12 sm:pb-16 px-5 sm:px-8"
    >
      <FloralParallax
        src={floralCorner}
        direction="top-right"
        intensity={36}
        className="absolute -top-2 -right-5 w-28 sm:-top-4 sm:-right-8 sm:w-52 md:w-56 opacity-60 sm:opacity-75"
      />
      <FloralParallax
        src={floralCorner}
        direction="bottom-left"
        intensity={30}
        className="absolute -bottom-2 -left-5 w-28 sm:-bottom-4 sm:-left-8 sm:w-52 md:w-56 opacity-60 sm:opacity-75"
        rotateClass="rotate-180"
      />

      <div className="relative z-10 max-w-2xl mx-auto">
        <ScrubReveal yOffset={24} scaleFrom={0.97} className="text-center">
          <p className="font-devanagari text-xs sm:text-sm tracking-[0.12em] text-[#8B6D85]">
            विवाह स्थल
          </p>
          <h2 className="mt-2 font-serif text-[clamp(2.2rem,5.5vw,3.4rem)] text-[#4A2B45]">
            The{' '}
            <span className="font-script-display text-[#9E3276] text-[1.2em] px-1">
              venue
            </span>
          </h2>
          <FloralDivider className="w-48 my-5" />
        </ScrubReveal>

        <ScrubReveal yOffset={28} scaleFrom={0.96} className="mt-10">
          <div className="overflow-hidden rounded-3xl border border-[#C69F76]/45 bg-gradient-to-br from-[#FBF5FA] via-white to-[#F2E6F5] shadow-[0_24px_55px_-28px_rgba(70,40,65,0.28)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#C69F76]/30">
              <ParallaxImageWindow
                src={venueSavoy}
                alt={weddingConfig.venueSummary}
                className="h-full w-full"
                travel={6.5}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3B1E36]/48 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-5 inline-flex items-center gap-1.5 glass-pill rounded-full px-3.5 py-1 text-[#4E2C47]">
                <MapPin className="w-3.5 h-3.5 text-[#9E3276]" />
                <span className="font-sans text-[0.62rem] tracking-[0.16em] uppercase font-medium">
                  {weddingConfig.city}
                </span>
              </div>
            </div>

            <div className="p-7 sm:p-10 text-center">
              <p className="font-sans text-[0.65rem] tracking-[0.22em] uppercase text-[#9E3276]">
                Wedding Destination
              </p>
              <h3 className="mt-2 font-serif text-3xl sm:text-4xl text-[#462841] leading-snug">
                {weddingConfig.venueSummary}
              </h3>
              <p className="mt-3 font-serif text-[1.1rem] leading-relaxed text-[#64445F] max-w-lg mx-auto">
                {weddingConfig.venueFullAddress}
              </p>

              <div className="mt-6 flex items-start justify-center gap-3 rounded-2xl bg-white/85 border border-[#C69F76]/28 p-4 max-w-lg mx-auto text-left">
                <Wind className="w-4 h-4 text-[#9E3276] shrink-0 mt-1" />
                <p className="font-devanagari text-[0.92rem] leading-relaxed text-[#61425C]">
                  {weddingConfig.stayNote}
                </p>
              </div>

              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={weddingConfig.venueMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-royal-sheen w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#922C6C] hover:bg-[#7B225A] text-white px-7 py-3 font-serif text-lg tracking-wide shadow-[0_12px_28px_-10px_rgba(146,44,108,0.55)] transition-all duration-300 hover:scale-[1.01]"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Open in Google Maps</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#C69F76]/45 bg-white/80 hover:bg-white px-5 py-3 font-serif text-[0.98rem] text-[#4A2B45] transition-colors"
                >
                  {copiedPhone ? (
                    <>
                      <Check className="w-4 h-4 text-[#2E7D5B]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#9E3276]" />
                      <span>{weddingConfig.conciergePhoneDisplay}</span>
                    </>
                  )}
                </button>

                <a
                  href={`https://wa.me/${weddingConfig.rsvpWhatsApp}?text=${encodeURIComponent(
                    `Hello! Reaching out regarding ${weddingConfig.bride.firstName} & ${weddingConfig.groom.firstName}'s wedding.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#C69F76]/45 bg-white/80 hover:bg-[#F5FBF7] px-5 py-3 font-serif text-[0.98rem] text-[#4A2B45] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#2E7D5B]" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <p className="mt-4 font-sans text-[0.62rem] tracking-[0.16em] uppercase text-[#8B6D85]">
                {weddingConfig.conciergeName}
              </p>
            </div>
          </div>
        </ScrubReveal>
      </div>
    </section>
  );
};
