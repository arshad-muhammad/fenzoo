"use client";

import { useEffect, useRef, useState } from "react";
import { Hero3DStage } from "@/components/sections/Hero3DStage";
import { NFC_DISC_SONGS, nfcSongEngine } from "@/lib/nfc-songs";

export function ChristmasHero() {
  const [activeDiscIdx, setActiveDiscIdx] = useState(8); // Starts in Ivory porcelain (#FCFBF9)
  const [isPlaying, setIsPlaying] = useState(false);
  const [dropSeq, setDropSeq] = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const playerWrapRef = useRef<HTMLDivElement>(null);
  const flyingLayerRef = useRef<HTMLDivElement>(null);
  const dropTimerRef = useRef<number | null>(null);

  const currentDisc = NFC_DISC_SONGS[activeDiscIdx];

  useEffect(() => {
    return () => {
      if (dropTimerRef.current !== null) {
        window.clearTimeout(dropTimerRef.current);
      }
      nfcSongEngine.stop();
    };
  }, []);

  const handleDiscClick = (idx: number, buttonEl: HTMLButtonElement) => {
    const song = NFC_DISC_SONGS[idx];

    // If clicking the currently playing disc, toggle pause/play
    if (idx === activeDiscIdx && isPlaying) {
      nfcSongEngine.stop();
      setIsPlaying(false);
      return;
    }

    // Start music immediately inside user click gesture
    nfcSongEngine.playDiscDropAndSong(song);
    setIsPlaying(true);

    // Animate a vinyl disc flying from the clicked disc position to the 3D player center
    const heroEl = heroRef.current;
    const playerEl = playerWrapRef.current;
    const flyingLayer = flyingLayerRef.current;

    if (heroEl && playerEl && flyingLayer) {
      const heroRect = heroEl.getBoundingClientRect();
      const btnRect = buttonEl.getBoundingClientRect();
      const playerRect = playerEl.getBoundingClientRect();

      const startX = btnRect.left - heroRect.left + btnRect.width / 2;
      const startY = btnRect.top - heroRect.top + btnRect.height / 2;
      const endX = playerRect.left - heroRect.left + playerRect.width / 2;
      const endY = playerRect.top - heroRect.top + playerRect.height * 0.48;

      const discEl = document.createElement("div");
      discEl.style.position = "absolute";
      discEl.style.left = "0px";
      discEl.style.top = "0px";
      discEl.style.width = "64px";
      discEl.style.height = "64px";
      discEl.style.borderRadius = "9999px";
      discEl.style.background =
        "radial-gradient(circle, #2a282e 0%, #141317 65%, #0a090c 100%)";
      discEl.style.boxShadow = `0 18px 40px rgba(0,0,0,0.35), 0 0 24px ${song.glow}`;
      discEl.style.display = "grid";
      discEl.style.placeItems = "center";
      discEl.style.pointerEvents = "none";
      discEl.style.zIndex = "30";

      const labelEl = document.createElement("div");
      labelEl.style.width = "26px";
      labelEl.style.height = "26px";
      labelEl.style.borderRadius = "9999px";
      labelEl.style.backgroundColor = song.color;
      labelEl.style.border = "2px solid rgba(255,255,255,0.65)";
      discEl.appendChild(labelEl);

      flyingLayer.appendChild(discEl);

      const anim = discEl.animate(
        [
          {
            transform: `translate(${startX - 32}px, ${startY - 32}px) scale(0.95) rotate(0deg)`,
            opacity: 1,
          },
          {
            transform: `translate(${(startX + endX) * 0.5 - 32}px, ${
              Math.min(startY, endY) - 85
            }px) scale(1.65) rotate(210deg)`,
            opacity: 1,
            offset: 0.48,
          },
          {
            transform: `translate(${endX - 32}px, ${endY - 32}px) scale(2.25) rotate(420deg)`,
            opacity: 0.15,
          },
        ],
        {
          duration: 620,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        }
      );

      anim.onfinish = () => {
        discEl.remove();
      };
    }

    if (dropTimerRef.current !== null) {
      window.clearTimeout(dropTimerRef.current);
    }

    // Swap hero background color & drop disc onto 3D spindle right as it lands
    dropTimerRef.current = window.setTimeout(() => {
      setActiveDiscIdx(idx);
      setDropSeq((s) => s + 1);
    }, 340);
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      nfcSongEngine.stop();
      setIsPlaying(false);
    } else {
      nfcSongEngine.playDiscDropAndSong(currentDisc);
      setIsPlaying(true);
      setDropSeq((s) => s + 1);
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative min-h-[100dvh] w-full overflow-hidden flex items-center justify-center pt-20 pb-10 transition-[background-color] duration-700 ease-out"
      style={{ backgroundColor: currentDisc.baseHex }}
    >
      {/* Soft ambient radial depth over the transitioning color */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${currentDisc.glow}38 0%, transparent 52%, rgba(16, 6, 9, 0.26) 100%)`,
        }}
      />

      {/* Seamless blend into the next section */}
      <div
        className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none z-[5]"
        style={{
          background: "linear-gradient(to bottom, transparent, var(--color-bg))",
        }}
      />

      {/* Flying Disc Animation Layer */}
      <div
        ref={flyingLayerRef}
        className="absolute inset-0 pointer-events-none overflow-hidden z-30"
        aria-hidden="true"
      />

      {/* Centered 3D Music Player */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-[660px] px-4">
        <div
          ref={playerWrapRef}
          className="w-full aspect-square max-h-[72dvh] flex items-center justify-center"
        >
          <Hero3DStage
            activeDiscIdx={activeDiscIdx}
            isPlaying={isPlaying}
            dropSeq={dropSeq}
          />
        </div>

        {/* Minimal icon-only play/pause control */}
        <button
          type="button"
          onClick={togglePlayPause}
          aria-label={isPlaying ? "Pause music" : "Play music"}
          className={`mt-1 w-11 h-11 rounded-full grid place-items-center backdrop-blur-xl border transition-all duration-300 cursor-pointer shadow-lg hover:scale-105 ${
            currentDisc.isLightBg
              ? "bg-white/80 border-[var(--color-border)] text-[var(--color-ink)]"
              : "bg-black/25 border-white/30 text-white"
          }`}
        >
          {isPlaying ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5-11-6.5z" />
            </svg>
          )}
        </button>
      </div>

      {/* Color NFC Discs Docked at the End of the Page */}
      <div
        className="absolute right-6 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3 p-3 rounded-full bg-white/20 backdrop-blur-xl border border-white/35 shadow-[0_18px_40px_rgba(0,0,0,0.16)] max-md:right-auto max-md:top-auto max-md:bottom-4 max-md:left-1/2 max-md:-translate-x-1/2 max-md:translate-y-0 max-md:flex-row max-md:flex-wrap max-md:justify-center max-md:max-w-[92vw]"
        role="group"
        aria-label="NFC Vinyl Discs"
      >
        {NFC_DISC_SONGS.map((disc, idx) => {
          const active = idx === activeDiscIdx && isPlaying;
          return (
            <button
              key={disc.id}
              type="button"
              onClick={(e) => handleDiscClick(idx, e.currentTarget)}
              aria-label={`${disc.label} NFC disc`}
              className={`group relative w-11 h-11 max-md:w-9 max-md:h-9 rounded-full bg-[#151418] grid place-items-center transition-all duration-300 cursor-pointer shadow-[0_6px_16px_rgba(0,0,0,0.3)] hover:scale-115 ${
                active
                  ? "scale-115 ring-2 ring-white shadow-[0_0_20px_rgba(255,255,255,0.65)]"
                  : ""
              }`}
            >
              {/* Vinyl groove sheen */}
              <span
                className="w-8 h-8 max-md:w-7 max-md:h-7 rounded-full border border-white/15 grid place-items-center"
              >
                <span
                  className="w-4 h-4 max-md:w-3.5 max-md:h-3.5 rounded-full border border-white/50 transition-transform duration-500 group-hover:rotate-90"
                  style={{ backgroundColor: disc.color }}
                />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
