import React, { useState } from 'react';
import { Check, Copy, Heart, MessageCircle, RotateCcw, Share2 } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { copyTextSafely } from '../lib/calendarUtils';
import { FloralDivider, GaneshaEmblem } from './Ornaments';
import { FloralParallax, ScrubReveal } from './ScrollMotion';
import floralCorner from '../assets/floral-corner.png';

interface ShareAndFooterProps {
  onReplayOpening: () => void;
}

export const ShareAndFooter: React.FC<ShareAndFooterProps> = ({ onReplayOpening }) => {
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `सादर आमंत्रण! You're warmly invited to celebrate the wedding of ${weddingConfig.bride.firstName} & ${weddingConfig.groom.firstName} (${weddingConfig.displayDate} · ${weddingConfig.city}). Open the invitation here:`;

  const handleCopy = async () => {
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${weddingConfig.bride.firstName} & ${weddingConfig.groom.firstName} — Wedding Invitation`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Cancelled or unsupported
      }
    }
    void handleCopy();
  };

  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-[#F5EAF6] via-[#EEE0F3] to-[#E5D3EE] pt-14 sm:pt-18 pb-24 sm:pb-20 px-5 sm:px-8 text-center">
      <FloralParallax
        src={floralCorner}
        direction="top-right"
        intensity={30}
        className="absolute -top-2 -right-5 w-28 sm:-top-4 sm:-right-8 sm:w-52 md:w-56 opacity-55 sm:opacity-70"
      />
      <FloralParallax
        src={floralCorner}
        direction="bottom-left"
        intensity={28}
        className="absolute -bottom-2 -left-5 w-28 sm:-bottom-4 sm:-left-8 sm:w-52 md:w-56 opacity-55 sm:opacity-70"
        rotateClass="rotate-180"
      />

      <div className="relative z-10 max-w-2xl mx-auto">
        <ScrubReveal yOffset={24} scaleFrom={0.96}>
          <GaneshaEmblem className="w-11 h-10 text-[#6C4A66] mx-auto" />
          <p className="mt-4 font-devanagari text-xs sm:text-sm tracking-[0.14em] text-[#7E5D78]">
            स्नेह एवं प्रतीक्षा के साथ
          </p>
          <h2 className="mt-3 flex flex-wrap items-baseline justify-center gap-x-2.5 leading-none">
            <span className="font-serif text-[clamp(2.4rem,7vw,4rem)] text-[#4A2B45]">
              {weddingConfig.bride.firstName}
            </span>
            <span className="font-serif italic text-[clamp(1.6rem,4vw,2.4rem)] text-[#8B5C80]">
              &amp;
            </span>
            <span className="font-script-display text-[clamp(2.9rem,8vw,4.7rem)] text-[#9E3276] pr-1">
              {weddingConfig.groom.firstName}
            </span>
          </h2>
          <p className="mt-2 font-devanagari text-base sm:text-lg text-[#6A4864]">
            {weddingConfig.hashtag} &middot; {weddingConfig.city} में आपका इंतज़ार है
          </p>
        </ScrubReveal>

        <FloralDivider className="w-48 my-8" />

        <ScrubReveal yOffset={18} scaleFrom={0.97}>
          <p className="font-devanagari text-base text-[#5C3D57] mb-5">
            परिवार एवं मित्रों के साथ यह आमंत्रण साझा करें
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-royal-sheen inline-flex items-center gap-2 rounded-full bg-[#2E7D5B] hover:bg-[#236347] text-white px-5 py-2.5 font-serif text-base sm:text-lg shadow-[0_10px_22px_-10px_rgba(46,125,91,0.55)] transition-transform hover:scale-[1.03]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-serif text-base sm:text-lg text-[#4E2C47] transition-transform hover:scale-[1.03]"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#2E7D5B]" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#9E3276]" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-serif text-base sm:text-lg text-[#4E2C47] transition-transform hover:scale-[1.03]"
            >
              <Share2 className="w-4 h-4 text-[#9E3276]" />
              <span>Share</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onReplayOpening}
            className="mt-10 inline-flex items-center gap-2 font-serif italic text-base text-[#755370] hover:text-[#9E3276] underline decoration-[#C69F76]/70 underline-offset-4 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay ribbon opening</span>
          </button>

          <p className="mt-8 font-serif text-sm text-[#7B5A76] flex items-center justify-center gap-1.5">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-[#9E3276] fill-[#E882B6]" aria-hidden="true" />
            <span className="sr-only">love</span>
            <span>for our sister&apos;s special day</span>
          </p>
        </ScrubReveal>
      </div>
    </footer>
  );
};
