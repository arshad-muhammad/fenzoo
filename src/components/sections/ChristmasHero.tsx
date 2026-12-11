"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Hero3DStage } from "@/components/sections/Hero3DStage";
import { useStore } from "@/context/StoreContext";
import { NFC_DISC_SONGS, nfcSongEngine } from "@/lib/nfc-songs";
import { messages } from "@/lib/theme-config";
import type { Product } from "@/lib/types";

interface ChristmasHeroProps {
  leadProduct: Product | null;
  secondaryProduct: Product | null;
}

export function ChristmasHero({
  leadProduct,
  secondaryProduct,
}: ChristmasHeroProps) {
  const { addToCart, formatMoney } = useStore();
  const [activeDiscIdx, setActiveDiscIdx] = useState(8); // Starts in Ivory porcelain (#FCFBF9)
  const [isPlaying, setIsPlaying] = useState(false);
  const [dropSeq, setDropSeq] = useState(0);
  const [adding, setAdding] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const playerWrapRef = useRef<HTMLDivElement>(null);
  const flyingLayerRef = useRef<HTMLDivElement>(null);
  const dropTimerRef = useRef<number | null>(null);

  const currentDisc = NFC_DISC_SONGS[activeDiscIdx];
  const leadVariant =
    leadProduct?.variants.find((v) => v.available) ??
    leadProduct?.variants[0] ??
    null;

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

    if (idx === activeDiscIdx && isPlaying) {
      nfcSongEngine.stop();
      setIsPlaying(false);
      return;
    }

    nfcSongEngine.playDiscDropAndSong(song);
    setIsPlaying(true);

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
      discEl.style.width = "52px";
      discEl.style.height = "52px";
      discEl.style.borderRadius = "9999px";
      discEl.style.background =
        "radial-gradient(circle, #2a282e 0%, #141317 65%, #0a090c 100%)";
      discEl.style.boxShadow = `0 18px 40px rgba(0,0,0,0.35), 0 0 24px ${song.glow}`;
      discEl.style.display = "grid";
      discEl.style.placeItems = "center";
      discEl.style.pointerEvents = "none";
      discEl.style.zIndex = "30";

      const labelEl = document.createElement("div");
      labelEl.style.width = "22px";
      labelEl.style.height = "22px";
      labelEl.style.borderRadius = "9999px";
      labelEl.style.backgroundColor = song.color;
      labelEl.style.border = "2px solid rgba(255,255,255,0.65)";
      discEl.appendChild(labelEl);

      flyingLayer.appendChild(discEl);

      const anim = discEl.animate(
        [
          {
            transform: `translate(${startX - 26}px, ${startY - 26}px) scale(0.95) rotate(0deg)`,
            opacity: 1,
          },
          {
            transform: `translate(${(startX + endX) * 0.5 - 26}px, ${
              Math.min(startY, endY) - 70
            }px) scale(1.45) rotate(200deg)`,
            opacity: 1,
            offset: 0.48,
          },
          {
            transform: `translate(${endX - 26}px, ${endY - 26}px) scale(1.85) rotate(400deg)`,
            opacity: 0.1,
          },
        ],
        {
          duration: 600,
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

    // Trigger smooth hero & 3D model color transition + spindle drop
    dropTimerRef.current = window.setTimeout(() => {
      setActiveDiscIdx(idx);
      setDropSeq((s) => s + 1);
    }, 260);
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

  const handleQuickAdd = async () => {
    if (!leadProduct || !leadVariant || !leadProduct.available) return;
    setAdding(true);
    try {
      await addToCart({
        variantId: leadVariant.id,
        quantity: 1,
        product: {
          id: leadProduct.id,
          handle: leadProduct.handle,
          title: leadProduct.title,
          variantTitle:
            leadVariant.title === "Default Title" ? "" : leadVariant.title,
          price: leadVariant.price,
          image: leadProduct.featuredMedia?.url ?? null,
        },
      });
    } finally {
      setAdding(false);
    }
  };

  const lightMode = currentDisc.isLightBg;

  return (
    <section
      ref={heroRef}
      className="relative min-h-[100dvh] lg:h-[100dvh] lg:min-h-[640px] w-full overflow-hidden flex items-center pt-[5.25rem] pb-8 max-md:pb-24 transition-[background-color,color] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{ backgroundColor: currentDisc.baseHex }}
    >
      {/* Smooth ambient glow layer */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          background: `radial-gradient(circle at 66% 48%, ${currentDisc.glow}45 0%, transparent 50%), radial-gradient(circle at 18% 80%, rgba(0, 0, 0, 0.22) 0%, transparent 58%)`,
        }}
      />

      {/* Seamless blend into next section */}
      <div
        className="absolute bottom-0 left-0 right-0 h-14 pointer-events-none z-[5]"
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

      <div className="fenzo-container relative z-10 grid grid-cols-[1.08fr_0.92fr] max-lg:grid-cols-1 items-center gap-[clamp(1.25rem,3vw,3rem)] pr-14 max-md:pr-0">
        {/* Left Editorial Text & Product CTA */}
        <div className="grid gap-3.5 justify-items-start">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full backdrop-blur-md border text-[0.74rem] font-semibold transition-all duration-700 ${
              lightMode
                ? "bg-white/85 border-[var(--color-border)] text-[var(--color-ink)]"
                : "bg-white/14 border-white/25 text-white"
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full animate-pulse shrink-0"
              style={{ backgroundColor: currentDisc.color }}
            />
            <span>
              {isPlaying
                ? `${currentDisc.genreLabel} · ${currentDisc.trackTitle}`
                : messages.hero.proofText}
            </span>
          </div>

          <h1
            className={`grid gap-[0.02em] !text-[clamp(2.65rem,5.4vw,4.85rem)] !leading-[0.98] transition-colors duration-700 ${
              lightMode ? "!text-[var(--color-ink)]" : "!text-[#FCFBF9]"
            }`}
          >
            <span className="block overflow-hidden pb-[0.05em]">
              <span
                className="store-hero__word"
                style={{ "--w-delay": "90ms" } as React.CSSProperties}
              >
                {messages.hero.headingLead}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.05em]">
              <span
                className="store-hero__word transition-colors duration-700"
                style={
                  {
                    "--w-delay": "180ms",
                    color: lightMode ? "var(--color-primary)" : currentDisc.glow,
                  } as React.CSSProperties
                }
              >
                {messages.hero.headingAccent}
              </span>
            </span>
          </h1>

          <p
            className={`text-[clamp(0.94rem,1.1vw,1.04rem)] leading-[1.5] max-w-[44ch] transition-colors duration-700 ${
              lightMode ? "text-[var(--color-ink-muted)]" : "text-white/82"
            }`}
          >
            {messages.hero.subheading}
          </p>

          {/* Compact Action & Price Bar */}
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            {leadProduct && leadVariant && (
              <button
                type="button"
                disabled={adding}
                onClick={() => void handleQuickAdd()}
                className={`btn !py-[0.78rem] !px-[1.5rem] transition-all duration-500 ${
                  lightMode
                    ? "btn--primary"
                    : "bg-white text-[var(--color-ink)] hover:bg-white/95 shadow-[0_14px_32px_rgba(0,0,0,0.22)]"
                }`}
              >
                <span>
                  {adding
                    ? messages.product.adding
                    : `Shop Speaker · ${formatMoney(leadProduct.price)}`}
                </span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            )}

            <Link
              href={
                secondaryProduct
                  ? `/products/${secondaryProduct.handle}`
                  : "/collections/table-and-candlelight"
              }
              className={`btn !py-[0.78rem] !px-[1.5rem] backdrop-blur-md transition-all duration-500 ${
                lightMode
                  ? "btn--secondary"
                  : "bg-white/14 text-white border border-white/30 hover:bg-white/22"
              }`}
            >
              {messages.hero.secondaryLabel}
            </Link>
          </div>

          <div
            className={`flex flex-wrap gap-x-5 gap-y-1.5 pt-0.5 text-[0.78rem] font-medium transition-colors duration-700 ${
              lightMode ? "text-[var(--color-ink-muted)]" : "text-white/78"
            }`}
          >
            {[messages.hero.perkOne, messages.hero.perkTwo, messages.hero.perkThree].map(
              (perk) => (
                <div key={perk} className="inline-flex items-center gap-1.5">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                  <span>{perk}</span>
                </div>
              )
            )}
          </div>
        </div>

        {/* Right / Center Smaller 3D Music Player */}
        <div className="flex flex-col items-center justify-center">
          <div
            ref={playerWrapRef}
            className="w-full max-w-[330px] xl:max-w-[360px] max-md:max-w-[260px] aspect-square flex items-center justify-center"
          >
            <Hero3DStage
              activeDiscIdx={activeDiscIdx}
              isPlaying={isPlaying}
              dropSeq={dropSeq}
            />
          </div>

          {/* Minimal Player Control Pill */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? "Pause music" : "Play music"}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[0.74rem] font-semibold backdrop-blur-xl border transition-all duration-500 cursor-pointer shadow-md hover:scale-105 ${
                lightMode
                  ? "bg-white/85 border-[var(--color-border)] text-[var(--color-ink)]"
                  : "bg-black/28 border-white/28 text-white"
              }`}
            >
              {isPlaying ? (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  </svg>
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5.5v13l11-6.5-11-6.5z" />
                  </svg>
                  <span>Tap a disc to play</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 9 Colorful NFC Discs Docked at the Right End of the Page */}
      <div
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2 p-2 rounded-full bg-white/18 backdrop-blur-xl border border-white/35 shadow-[0_18px_40px_rgba(0,0,0,0.18)] max-md:right-auto max-md:top-auto max-md:bottom-3.5 max-md:left-1/2 max-md:-translate-x-1/2 max-md:translate-y-0 max-md:flex-row max-md:flex-wrap max-md:justify-center max-md:max-w-[92vw]"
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
              title={`${disc.genreLabel}: ${disc.trackTitle}`}
              aria-label={`${disc.label} NFC disc — ${disc.genreLabel}: ${disc.trackTitle}`}
              className={`group relative w-9 h-9 max-md:w-8 max-md:h-8 rounded-full bg-[#151418] grid place-items-center transition-all duration-300 cursor-pointer shadow-[0_6px_14px_rgba(0,0,0,0.3)] hover:scale-115 ${
                active
                  ? "scale-115 ring-2 ring-white shadow-[0_0_18px_rgba(255,255,255,0.65)]"
                  : ""
              }`}
            >
              <span className="w-6.5 h-6.5 max-md:w-6 max-md:h-6 rounded-full border border-white/15 grid place-items-center">
                <span
                  className="w-3.5 h-3.5 max-md:w-3 max-md:h-3 rounded-full border border-white/50 transition-transform duration-500 group-hover:rotate-90"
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
