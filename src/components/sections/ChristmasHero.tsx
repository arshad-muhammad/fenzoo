"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HERO_NFC_DISCS, Hero3DStage } from "@/components/sections/Hero3DStage";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { NFC_DISC_SONGS, nfcSongEngine } from "@/lib/nfc-songs";
import { messages } from "@/lib/theme-config";
import type { Product } from "@/lib/types";

interface ChristmasHeroProps {
  leadProduct: Product | null;
  secondaryProduct: Product | null;
}

interface HeroProductView {
  id: string;
  code: string;
  tag: string;
  titleTop: string;
  titleBottom: string;
  clarityLine: string;
  image: string;
  thumbImage: string;
  thumbLabel: string;
  product: Product | null;
  specs: string[];
  showNfcDemo: boolean;
}

export function ChristmasHero({
  leadProduct,
  secondaryProduct,
}: ChristmasHeroProps) {
  const { addToCart, formatMoney, nfcTracks } = useStore();

  const heroDiscs = useMemo(() => {
    return HERO_NFC_DISCS.map((baseDisc) => {
      const override = nfcTracks[baseDisc.id];
      if (!override) return baseDisc;
      const preset = override.presetId
        ? NFC_DISC_SONGS.find((s) => s.id === override.presetId)
        : undefined;
      return {
        ...baseDisc,
        ...(preset
          ? {
              genre: preset.genre,
              genreLabel: preset.genreLabel,
              bpm: preset.bpm,
              bassNotes: preset.bassNotes,
              leadNotes: preset.leadNotes,
              chordNotes: preset.chordNotes,
              trackTitle: preset.trackTitle,
            }
          : {}),
        trackTitle:
          override.trackTitle || preset?.trackTitle || baseDisc.trackTitle,
        audioUrl: override.audioUrl || undefined,
      };
    });
  }, [nfcTracks]);

  const productViews: HeroProductView[] = [
    {
      id: "vinyl-speaker",
      code: "01",
      tag: "TACTILE NFC AUDIO",
      titleTop: "VINYL SPEAKER",
      titleBottom: "SERIES 01™",
      clarityLine:
        "Magnetic mini turntable that sticks to your fridge or sits on your desk. Drop any of 9 NFC discs to spin & play instantly.",
      image: cloudinaryUrl("/images/hero-vinyl-speaker-v2.jpg", { width: 1200 }),
      thumbImage: cloudinaryUrl("/images/card-vinyl-speaker-v2.jpg", {
        width: 480,
      }),
      thumbLabel: "Vinyl Speaker",
      product: leadProduct,
      specs: ["9 NFC DISCS", "MAGNETIC BACK", "64MB + USB-C"],
      showNfcDemo: true,
    },
    {
      id: "tree-lamp",
      code: "02",
      tag: " AMBIENT PROJECTION ",
      titleTop: "TREE LAMP",
      titleBottom: "GLOW 01™",
      clarityLine:
        "Flexible coiled USB evergreen lamp with red berry accents. Angle the warm LED lens to cast crisp snowflakes & stars across any wall.",
      image: cloudinaryUrl("/images/spotlight-tree-lamp.jpg", { width: 1200 }),
      thumbImage: cloudinaryUrl("/images/card-tree-lamp.jpg", { width: 480 }),
      thumbLabel: "Tree Lamp",
      product: secondaryProduct,
      specs: ["WARM LED LENS", "FLEX COIL STEM", "4 OPTICAL DISCS"],
      showNfcDemo: false,
    },
  ];

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const [selectedEditionIdx, setSelectedEditionIdx] = useState(0);
  const [selectedFinishIdx, setSelectedFinishIdx] = useState(0);
  const [dockedDiscIdx, setDockedDiscIdx] = useState<number | null>(null);
  const [selectedNfcIdx, setSelectedNfcIdx] = useState<number>(0);
  const [flyingRequest, setFlyingRequest] = useState<{
    targetIdx: number;
    seq: number;
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [adding, setAdding] = useState(false);

  const heroTrackRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const activeSlideRef = useRef(0);
  const isProgrammaticScrollRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);

  const currentView = productViews[activeSlideIdx];
  const activeProduct = currentView.product ?? leadProduct;

  const editionOption = activeProduct?.options[0] ?? null;
  const finishOption = activeProduct?.options[1] ?? null;

  const selectedEditionVal =
    editionOption?.values[selectedEditionIdx] ?? editionOption?.values[0];
  const selectedFinishVal =
    finishOption?.values[selectedFinishIdx] ?? finishOption?.values[0];

  const activeVariant =
    activeProduct?.variants.find((v) => {
      const matchFirst =
        !selectedEditionVal || v.options[0] === selectedEditionVal;
      const matchSecond =
        !selectedFinishVal || v.options[1] === selectedFinishVal;
      return matchFirst && matchSecond;
    }) ??
    activeProduct?.variants.find((v) => v.available) ??
    activeProduct?.variants[0] ??
    null;

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
      nfcSongEngine.stop();
    };
  }, []);

  // Scroll-driven product switching inside the sticky hero track
  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const track = heroTrackRef.current;
      if (!track) return;

      // Only drive scroll-switching on desktop sticky layout
      if (window.innerWidth < 1024) {
        if (progressBarRef.current) {
          progressBarRef.current.style.width =
            activeSlideRef.current === 0 ? "50%" : "100%";
        }
        return;
      }

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.round(progress * 100)}%`;
      }

      if (isProgrammaticScrollRef.current) {
        return;
      }

      const nextIdx = progress >= 0.42 ? 1 : 0;
      if (nextIdx !== activeSlideRef.current) {
        activeSlideRef.current = nextIdx;
        setActiveSlideIdx(nextIdx);
        setAnimKey((k) => k + 1);
        setSelectedEditionIdx(0);
        setSelectedFinishIdx(0);
        if (nextIdx !== 0) {
          nfcSongEngine.stop();
          setIsPlaying(false);
        }
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const handleSelectProduct = (idx: number) => {
    if (idx !== activeSlideRef.current) {
      activeSlideRef.current = idx;
      setActiveSlideIdx(idx);
      setAnimKey((k) => k + 1);
      setSelectedEditionIdx(0);
      setSelectedFinishIdx(0);
    }

    // Sync desktop sticky scroll position when clicking 01 / 02 directly
    const track = heroTrackRef.current;
    if (track && window.innerWidth >= 1024) {
      isProgrammaticScrollRef.current = true;
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
      lockTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 750);
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetY = idx === 0 ? trackTop : trackTop + scrollable * 0.62;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const launchDiscToPlayer = useCallback(
    (idx: number) => {
      const safeIdx =
        ((idx % heroDiscs.length) + heroDiscs.length) % heroDiscs.length;
      nfcSongEngine.unlock();

      if (dockedDiscIdx === safeIdx && !flyingRequest) {
        if (isPlaying) {
          nfcSongEngine.stop();
          setIsPlaying(false);
        } else {
          nfcSongEngine.playDiscDropAndSong(heroDiscs[safeIdx]);
          setIsPlaying(true);
        }
        return;
      }

      nfcSongEngine.stop();
      setIsPlaying(false);
      setSelectedNfcIdx(safeIdx);
      setFlyingRequest((prev) => ({
        targetIdx: safeIdx,
        seq: (prev?.seq ?? 0) + 1,
      }));
    },
    [dockedDiscIdx, flyingRequest, heroDiscs, isPlaying]
  );

  const handleDiscLanded = useCallback(
    (idx: number) => {
      setFlyingRequest(null);
      setDockedDiscIdx(idx);
      setSelectedNfcIdx(idx);
      setIsPlaying(true);
      nfcSongEngine.playDiscDropAndSong(heroDiscs[idx]);
    },
    [heroDiscs]
  );

  const handleTogglePlayPause = useCallback(() => {
    nfcSongEngine.unlock();
    if (dockedDiscIdx === null) {
      launchDiscToPlayer(selectedNfcIdx);
      return;
    }
    if (isPlaying) {
      nfcSongEngine.stop();
      setIsPlaying(false);
      return;
    }
    nfcSongEngine.playDiscDropAndSong(heroDiscs[dockedDiscIdx]);
    setIsPlaying(true);
  }, [dockedDiscIdx, heroDiscs, isPlaying, launchDiscToPlayer, selectedNfcIdx]);

  const handlePrevDisc = useCallback(() => {
    const base = dockedDiscIdx ?? selectedNfcIdx;
    const prevIdx = (base - 1 + heroDiscs.length) % heroDiscs.length;
    nfcSongEngine.unlock();
    nfcSongEngine.stop();
    setIsPlaying(false);
    setSelectedNfcIdx(prevIdx);
    setFlyingRequest((prev) => ({
      targetIdx: prevIdx,
      seq: (prev?.seq ?? 0) + 1,
    }));
  }, [dockedDiscIdx, heroDiscs.length, selectedNfcIdx]);

  const handleNextDisc = useCallback(() => {
    const base = dockedDiscIdx ?? selectedNfcIdx;
    const nextIdx = (base + 1) % heroDiscs.length;
    nfcSongEngine.unlock();
    nfcSongEngine.stop();
    setIsPlaying(false);
    setSelectedNfcIdx(nextIdx);
    setFlyingRequest((prev) => ({
      targetIdx: nextIdx,
      seq: (prev?.seq ?? 0) + 1,
    }));
  }, [dockedDiscIdx, heroDiscs.length, selectedNfcIdx]);

  const handleAddToBag = async () => {
    if (!activeProduct || !activeVariant || !activeProduct.available) return;
    setAdding(true);
    try {
      await addToCart({
        variantId: activeVariant.id,
        quantity: 1,
        product: {
          id: activeProduct.id,
          handle: activeProduct.handle,
          title: activeProduct.title,
          variantTitle:
            activeVariant.title === "Default Title" ? "" : activeVariant.title,
          price: activeVariant.price,
          image: activeProduct.featuredMedia?.url
            ? cloudinaryUrl(activeProduct.featuredMedia.url, { width: 320 })
            : null,
        },
      });
    } finally {
      setAdding(false);
    }
  };

  const activeDisc =
    dockedDiscIdx !== null ? heroDiscs[dockedDiscIdx] : heroDiscs[selectedNfcIdx];

  return (
    <section
      ref={heroTrackRef}
      className="relative lg:h-[215vh] max-lg:h-auto w-full"
    >
      <div
        className="sticky max-lg:static top-0 min-h-[100dvh] lg:h-[100dvh] lg:min-h-[660px] w-full overflow-hidden flex items-center pt-[5.75rem] pb-14"
        style={{
          background:
            "radial-gradient(circle at 52% 28%, #6d8195 0%, #55687b 42%, #47596b 100%)",
        }}
      >
        {/* Atmospheric Mist & Subtle Oversized fenzo Watermark */}
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-6 opacity-[0.11] blur-[5px] -rotate-6">
            <Image
              src="/images/fenzo-ghost.png"
              alt=""
              width={260}
              height={226}
              className="w-[clamp(8rem,18vw,16rem)] h-auto object-contain"
            />
            <span className="fenzo-wordmark text-[clamp(9rem,22vw,20rem)] text-white whitespace-nowrap">
              fenzo
            </span>
          </div>
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 52%, rgba(226,237,247,0.12) 0%, transparent 56%), linear-gradient(180deg, rgba(28,40,52,0.22) 0%, transparent 22%, rgba(75,94,113,0.92) 98%)",
            }}
          />
        </div>

        <div className="fenzo-container relative z-10 grid grid-cols-[1.02fr_1.15fr_0.83fr] max-xl:grid-cols-[1fr_1fr] max-lg:grid-cols-1 items-center gap-[clamp(1.5rem,3vw,2.5rem)]">
          {/* LEFT COLUMN: Animated Headline, Clarity Copy, Options & Hex CTA */}
          <div
            key={`text-${animKey}`}
            className="grid gap-5 justify-items-start max-lg:order-2"
          >
            <div className="grid gap-2">
              <span
                className="mono-meta text-white/75 tracking-[0.14em] hero-anim-fade"
                style={{ animationDelay: "20ms" }}
              >
                {currentView.tag}
              </span>

              <h1 className="!text-[clamp(2.4rem,4.4vw,3.95rem)] !leading-[1.16] tracking-[-0.025em] text-white">
                <span className="block overflow-hidden pt-[0.06em]">
                  <span
                    className="hero-anim-line"
                    style={{ animationDelay: "50ms" }}
                  >
                    {currentView.titleTop}
                  </span>
                </span>
                <span className="block overflow-hidden pt-[0.08em] pb-[0.04em]">
                  <span
                    className="hero-anim-line text-[#E2EDF7]"
                    style={{ animationDelay: "130ms" }}
                  >
                    {currentView.titleBottom}
                  </span>
                </span>
              </h1>

              <p
                className="text-[0.9rem] leading-[1.5] text-white/84 max-w-[38ch] pt-1 hero-anim-fade"
                style={{ animationDelay: "190ms" }}
              >
                {currentView.clarityLine}
              </p>
            </div>

            {/* Interactive Spec / Variant Matrix */}
            <div
              className="grid gap-2.5 w-full max-w-[380px] pt-1 hero-anim-fade"
              style={{ animationDelay: "240ms" }}
            >
              {editionOption && !activeProduct?.hasOnlyDefaultVariant && (
                <div className="grid grid-cols-[84px_1fr] items-baseline gap-3">
                  <span className="mono-meta text-white/60">
                    {editionOption.name.toUpperCase()}
                  </span>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {editionOption.values.map((val, idx) => {
                      const active = idx === selectedEditionIdx;
                      const shortLabel = val
                        .replace("Player + ", "")
                        .replace("Deluxe + ", "")
                        .replace("Lamp + ", "");
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setSelectedEditionIdx(idx)}
                          className={`font-[family-name:var(--font-mono)] text-[0.68rem] tracking-[0.1em] uppercase bg-transparent border-0 p-0 pb-0.5 cursor-pointer transition-colors ${
                            active
                              ? "text-white border-b border-white font-medium"
                              : "text-white/60 hover:text-white"
                          }`}
                        >
                          {shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {finishOption && (
                <div className="grid grid-cols-[84px_1fr] items-baseline gap-3">
                  <span className="mono-meta text-white/60">
                    {finishOption.name.toUpperCase()}
                  </span>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {finishOption.values.map((val, idx) => {
                      const active = idx === selectedFinishIdx;
                      const shortLabel = val
                        .replace(" Acrylic", "")
                        .replace(" Pearl", "");
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setSelectedFinishIdx(idx)}
                          className={`font-[family-name:var(--font-mono)] text-[0.68rem] tracking-[0.1em] uppercase bg-transparent border-0 p-0 pb-0.5 cursor-pointer transition-colors ${
                            active
                              ? "text-white border-b border-white font-medium"
                              : "text-white/60 hover:text-white"
                          }`}
                        >
                          {shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentView.showNfcDemo ? (
                <div className="grid grid-cols-[84px_1fr] items-center gap-3 pt-0.5">
                  <span className="mono-meta text-white/60">NFC DISC</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {heroDiscs.map((disc, idx) => {
                      const playingThis = isPlaying && dockedDiscIdx === idx;
                      return (
                        <button
                          key={disc.id}
                          type="button"
                          onClick={() => launchDiscToPlayer(idx)}
                          title={`Play NFC Disc: ${disc.trackTitle}`}
                          aria-label={`Play ${disc.label} NFC disc`}
                          className={`w-5 h-5 rounded-full bg-[#15181C] grid place-items-center border transition-transform cursor-pointer ${
                            playingThis
                              ? "scale-125 border-white ring-2 ring-white/40"
                              : "border-white/25 hover:scale-110"
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: disc.color }}
                          />
                        </button>
                      );
                    })}
                    <span className="mono-meta !text-[0.6rem] text-white/75 ml-1">
                      {isPlaying && dockedDiscIdx !== null
                        ? `PLAYING: ${activeDisc.label.toUpperCase()}`
                        : "PICK A DISC"}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-[84px_1fr] items-baseline gap-3 pt-0.5">
                  <span className="mono-meta text-white/60">POWER</span>
                  <span className="font-[family-name:var(--font-mono)] text-[0.68rem] tracking-[0.1em] uppercase text-white/85">
                    USB FLEXIBLE GOOSENECK · WARM LED
                  </span>
                </div>
              )}
            </div>

            {/* Hexagonal Arrow CTA + Price */}
            <div
              className="flex items-center gap-5 pt-2 hero-anim-fade"
              style={{ animationDelay: "300ms" }}
            >
              <button
                type="button"
                disabled={adding || !activeProduct || !activeVariant}
                onClick={() => void handleAddToBag()}
                className="hex-action-btn group"
                aria-label={messages.hero?.ctaLabel ?? "ADD TO BAG"}
              >
                <svg
                  className="hex-frame absolute inset-0 w-full h-full"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                >
                  <polygon
                    points="32,2 58,17 58,47 32,62 6,47 6,17"
                    stroke="rgba(255,255,255,0.62)"
                    strokeWidth="1.2"
                    fill="rgba(255,255,255,0.04)"
                  />
                </svg>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="relative z-10 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                >
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </button>

              <div className="grid gap-0.5">
                <button
                  type="button"
                  disabled={adding || !activeProduct || !activeVariant}
                  onClick={() => void handleAddToBag()}
                  className="text-left font-[family-name:var(--font-mono)] text-[0.68rem] tracking-[0.14em] uppercase text-white/80 hover:text-white bg-transparent border-0 p-0 cursor-pointer"
                >
                  {adding
                    ? "ADDING..."
                    : (messages.hero?.ctaLabel ?? "ADD TO BAG")}
                </button>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-[family-name:var(--font-body)] text-[1.45rem] font-semibold tracking-tight text-white">
                    {activeVariant
                      ? formatMoney(activeVariant.price)
                      : activeProduct
                        ? formatMoney(activeProduct.price)
                        : "€38.49"}
                  </span>
                  {activeProduct && (
                    <Link
                      href={`/products/${activeProduct.handle}`}
                      className="mono-meta !text-[0.62rem] underline underline-offset-4 text-white/70 hover:text-white"
                    >
                      DETAILS
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* CENTER COLUMN: Stationary Left-Facing Product Cutout + Controls + 5 Aligned NFC Discs */}
          <div className="relative flex flex-col items-center justify-center max-lg:order-1">
            {currentView.showNfcDemo ? (
              <Hero3DStage
                discs={heroDiscs}
                dockedDiscIdx={dockedDiscIdx}
                flyingRequest={flyingRequest}
                isPlaying={isPlaying}
                onDiscClick={launchDiscToPlayer}
                onDiscLanded={handleDiscLanded}
                onPrev={handlePrevDisc}
                onTogglePlay={handleTogglePlayPause}
                onNext={handleNextDisc}
              />
            ) : (
              <div
                key={`stage-${animKey}`}
                className="hero-anim-product relative w-full max-w-[460px] aspect-[4/3.6] overflow-hidden rounded-[8px]"
              >
                <Image
                  src={currentView.image}
                  alt={currentView.titleTop}
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 460px"
                  className="object-cover"
                />
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Two Clickable Product Switch Cards (01 & 02) + Counter + Socials */}
          <div className="flex flex-col items-end max-xl:col-span-2 max-xl:flex-row max-xl:items-center max-xl:justify-between max-lg:col-span-1 max-lg:order-3 gap-5">
            <div className="grid gap-3 w-full max-w-[300px] max-xl:max-w-[340px]">
              <div className="grid grid-cols-2 gap-3">
                {productViews.map((item, idx) => {
                  const isSelected = idx === activeSlideIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectProduct(idx)}
                      className={`group relative aspect-[4/4.6] rounded-[4px] overflow-hidden bg-[#BCCAD8] cursor-pointer transition-all duration-300 ${
                        isSelected
                          ? "border-2 border-white shadow-[0_18px_36px_rgba(14,24,34,0.42)] -translate-y-1"
                          : "border border-white/30 opacity-80 hover:opacity-100 hover:-translate-y-1 shadow-[0_12px_26px_rgba(14,24,34,0.25)]"
                      }`}
                      aria-label={`Select ${item.thumbLabel}`}
                      aria-pressed={isSelected}
                    >
                      <Image
                        src={item.thumbImage}
                        alt={item.thumbLabel}
                        fill
                        sizes="160px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-[3px] bg-[#16222e]/75 font-[family-name:var(--font-mono)] text-[0.55rem] tracking-[0.1em] text-white">
                        {item.code}
                      </span>
                      <span className="absolute inset-x-0 bottom-0 px-2 py-1.5 bg-gradient-to-t from-[#16222e]/85 to-transparent font-[family-name:var(--font-mono)] text-[0.58rem] tracking-[0.1em] uppercase text-white text-left">
                        {item.thumbLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Pagination Counter: 01 ———— 02 */}
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleSelectProduct(0)}
                  className={`font-[family-name:var(--font-mono)] text-[0.68rem] bg-transparent border-0 p-0 cursor-pointer ${
                    activeSlideIdx === 0
                      ? "text-white font-semibold"
                      : "text-white/60 hover:text-white"
                  }`}
                  aria-label="Show product 01"
                >
                  01
                </button>
                <div className="w-16 h-[1px] bg-white/35 relative">
                  <div
                    className="absolute left-0 top-0 h-full bg-white transition-all duration-500 ease-[var(--ease-expo)]"
                    style={{
                      width: `${((activeSlideIdx + 1) / productViews.length) * 100}%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectProduct(1)}
                  className={`font-[family-name:var(--font-mono)] text-[0.68rem] bg-transparent border-0 p-0 cursor-pointer ${
                    activeSlideIdx === 1
                      ? "text-white font-semibold"
                      : "text-white/60 hover:text-white"
                  }`}
                  aria-label="Show product 02"
                >
                  02
                </button>
              </div>
            </div>

            {/* Crisp White Social Icons */}
            <div className="flex items-center gap-2 pt-4 max-xl:pt-0">
              <Link
                href="/blogs/journal"
                className="w-[26px] h-[26px] rounded-full bg-white text-[var(--color-ink-dark)] grid place-items-center transition-transform hover:-translate-y-0.5"
                aria-label="FENZO Journal"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <rect x="3" y="3" width="18" height="18" rx="4" />
                  <circle cx="12" cy="12" r="4" />
                </svg>
              </Link>
              <Link
                href="/collections/all"
                className="w-[26px] h-[26px] rounded-full bg-white text-[var(--color-ink-dark)] grid place-items-center transition-transform hover:-translate-y-0.5"
                aria-label="Explore Catalog"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    d="M9 18V5l12-2v13"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                  />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
              </Link>
              <Link
                href="/pages/about"
                className="w-[26px] h-[26px] rounded-full bg-white text-[var(--color-ink-dark)] grid place-items-center transition-transform hover:-translate-y-0.5"
                aria-label="About FENZO"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll-Driven Progress Indicator at Bottom Center of Hero */}
        <div className="hidden lg:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-20 items-center gap-3 px-4 py-1.5 rounded-full bg-[#16222e]/60 backdrop-blur-md border border-white/18">
          <span className="font-[family-name:var(--font-mono)] text-[0.58rem] tracking-[0.12em] uppercase text-white/80">
            {activeSlideIdx === 0
              ? "SCROLL FOR TREE LAMP"
              : "TREE LAMP ACTIVE · SCROLL DOWN"}
          </span>
          <div className="w-20 h-[2px] rounded-full bg-white/25 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-white transition-[width] duration-75"
              style={{ width: "0%" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
