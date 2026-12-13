"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HERO_NFC_DISCS, Hero3DStage } from "@/components/sections/Hero3DStage";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { summarizeDescription } from "@/lib/format-description";
import { NFC_DISC_SONGS, nfcSongEngine } from "@/lib/nfc-songs";
import { messages } from "@/lib/theme-config";
import type { CatalogStatus, Product } from "@/lib/types";

interface ChristmasHeroProps {
  leadProduct: Product | null;
  secondaryProduct: Product | null;
  catalogStatus?: CatalogStatus;
}

interface HeroProductView {
  id: string;
  switchLabel: string;
  title: string;
  description: string;
  highlights: string[];
  image: string;
  detailImage: string;
  detailCaption: string;
  product: Product | null;
  showNfcDemo: boolean;
}

export function ChristmasHero({
  leadProduct,
  secondaryProduct,
  catalogStatus = "ok",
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

  const allViews: HeroProductView[] = [
    {
      id: "vinyl-speaker",
      switchLabel: leadProduct?.vendor || "Vinyl Speaker",
      title: leadProduct?.title || "Magnetic NFC Vinyl Speaker",
      description:
        summarizeDescription(leadProduct?.description, 132) ||
        "A pocket-sized turntable that sticks to your fridge or sits on your desk. Drop any of the 9 NFC discs to spin and play.",
      highlights: ["9 NFC discs", "Magnetic mount", "USB-C rechargeable"],
      image:
        leadProduct?.featuredMedia?.url ||
        cloudinaryUrl("/images/hero-vinyl-speaker-v2.jpg", { width: 1200 }),
      detailImage:
        leadProduct?.media[1]?.url ||
        cloudinaryUrl("/images/card-nfc-discs-v2.jpg", { width: 400 }),
      detailCaption: "9 NFC discs",
      product: leadProduct,
      showNfcDemo: true,
    },
    {
      id: "tree-lamp",
      switchLabel: secondaryProduct?.vendor || "Tree Lamp",
      title: secondaryProduct?.title || "Tree Projection Lamp",
      description:
        summarizeDescription(secondaryProduct?.description, 132) ||
        "A flexible USB evergreen lamp that casts crisp warm snowflakes and stars across your wall or ceiling.",
      highlights: ["Warm LED lens", "Flexible gooseneck", "Optical discs"],
      image:
        secondaryProduct?.featuredMedia?.url ||
        cloudinaryUrl("/images/spotlight-tree-lamp.jpg", { width: 1200 }),
      detailImage:
        secondaryProduct?.media[1]?.url ||
        cloudinaryUrl("/images/card-proj-slides.jpg", { width: 400 }),
      detailCaption: "Optical slides",
      product: secondaryProduct,
      showNfcDemo: false,
    },
  ];

  const productViews = secondaryProduct ? allViews : [allViews[0]];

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
  const [actionError, setActionError] = useState<string | null>(null);
  const [lampTilt, setLampTilt] = useState({ rx: 0, ry: 0 });

  const heroTrackRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const activeSlideRef = useRef(0);
  const isProgrammaticScrollRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);

  const currentView = productViews[activeSlideIdx] ?? productViews[0];
  const hasMultipleViews = productViews.length > 1;
  const activeProduct = currentView.product;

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

  const isVariantAvailable = Boolean(
    activeProduct?.available && activeVariant?.available
  );

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
      nfcSongEngine.stop();
    };
  }, []);

  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const track = heroTrackRef.current;
      if (!track) return;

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

      const nextIdx = progress >= 0.45 ? 1 : 0;
      if (nextIdx !== activeSlideRef.current) {
        activeSlideRef.current = nextIdx;
        setActiveSlideIdx(nextIdx);
        setAnimKey((k) => k + 1);
        setSelectedEditionIdx(0);
        setSelectedFinishIdx(0);
        setActionError(null);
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
      setActionError(null);
      if (idx !== 0) {
        nfcSongEngine.stop();
        setIsPlaying(false);
      }
    }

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
      const targetY = idx === 0 ? trackTop : trackTop + scrollable * 0.64;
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
    if (!activeProduct || !activeVariant || !isVariantAvailable) return;
    setAdding(true);
    setActionError(null);
    try {
      const res = await addToCart({
        variantId: activeVariant.id,
        quantity: 1,
        product: {
          id: activeProduct.id,
          handle: activeProduct.handle,
          title: activeProduct.title,
          variantTitle:
            activeVariant.title === "Default Title" ? "" : activeVariant.title,
          price: activeVariant.price,
          currencyCode:
            activeVariant.currencyCode ?? activeProduct.currencyCode,
          image: activeProduct.featuredMedia?.url
            ? cloudinaryUrl(activeProduct.featuredMedia.url, { width: 320 })
            : null,
        },
      });
      if (!res.ok && res.error) {
        setActionError(res.error);
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <section
      ref={heroTrackRef}
      data-hero-page
      data-scroll-scrub
      className={`relative w-full ${
        hasMultipleViews ? "lg:h-[185vh] max-lg:h-auto" : "h-auto"
      }`}
    >
      <div
        className="sticky max-lg:static top-0 min-h-[100dvh] lg:h-[100dvh] lg:min-h-[640px] w-full overflow-hidden flex items-center pt-[74px] pb-10 max-lg:pt-24 max-lg:pb-14"
        style={{
          background:
            "radial-gradient(ellipse at 68% 36%, #9e1829 0%, #6d0e1a 52%, #4e0812 100%)",
        }}
      >
        {/* Depth Layer: Scroll-Scrubbed Editorial Wordmark & Warm Spotlight */}
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          <div className="hero-scrub-watermark absolute left-1/2 top-[47%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-6">
            <Image
              src="/images/fenzo-ghost.png"
              alt=""
              width={240}
              height={208}
              className="w-[clamp(7rem,16vw,14rem)] h-auto object-contain"
            />
            <span className="fenzo-wordmark text-[clamp(8rem,20vw,18rem)] text-white whitespace-nowrap">
              fenzo
            </span>
          </div>

          <div
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: activeSlideIdx === 1 ? 1 : 0.65,
              background:
                activeSlideIdx === 1
                  ? "radial-gradient(circle at 72% 45%, rgba(255,212,168,0.18) 0%, transparent 52%), linear-gradient(180deg, rgba(28,3,7,0.16) 0%, transparent 28%, #4e0812 98%)"
                  : "radial-gradient(circle at 70% 42%, rgba(255,196,208,0.15) 0%, transparent 54%), linear-gradient(180deg, rgba(28,3,7,0.16) 0%, transparent 28%, #4e0812 98%)",
            }}
          />
        </div>

        <div className="fenzo-container relative z-10 grid grid-cols-2 max-lg:grid-cols-1 items-center gap-[clamp(2rem,4.5vw,4.5rem)]">
          {/* Left: Clean Product Copy, Options & Liquid Glass Actions */}
          <div
            key={`text-${animKey}`}
            className="grid gap-4 sm:gap-5 justify-items-start max-w-[480px] max-lg:max-w-none max-lg:order-2"
          >
            {/* Product Switcher Pills (shown when 2+ products are published) */}
            {hasMultipleViews && (
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.1] border border-white/18 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
                {productViews.map((item, idx) => {
                  const selected = idx === activeSlideIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectProduct(idx)}
                      className={`px-4 py-1.5 rounded-full text-[0.8rem] font-medium transition-all cursor-pointer border-0 max-w-[170px] truncate ${
                        selected
                          ? "bg-white/92 text-[var(--color-ink-dark)] shadow-[0_4px_14px_rgba(24,3,7,0.28)]"
                          : "bg-transparent text-white/80 hover:text-white"
                      }`}
                    >
                      {item.switchLabel}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid gap-2.5 hero-anim-fade">
              <h1 className="!text-[clamp(1.85rem,3.1vw,2.75rem)] !leading-[1.1] tracking-[-0.03em] text-white line-clamp-2">
                {currentView.title}
              </h1>

              <p className="text-[0.95rem] leading-[1.58] text-white/80 max-w-[42ch] line-clamp-3">
                {currentView.description}
              </p>
            </div>

            {/* Variant Selector Pills */}
            <div
              className="grid gap-3 w-full hero-anim-fade"
              style={{ animationDelay: "70ms" }}
            >
              {editionOption && !activeProduct?.hasOnlyDefaultVariant && (
                <div className="grid gap-1.5">
                  <span className="text-[0.76rem] font-medium text-white/65">
                    {editionOption.name}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {editionOption.values.slice(0, 4).map((val, idx) => {
                      const active = idx === selectedEditionIdx;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setSelectedEditionIdx(idx)}
                          className={`glass-pill px-3.5 py-1.5 text-[0.8rem] font-medium ${
                            active ? "is-active" : ""
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                    {editionOption.values.length > 4 && activeProduct && (
                      <Link
                        href={`/products/${activeProduct.handle}`}
                        className="text-[0.78rem] text-white/70 hover:text-white underline underline-offset-4 ml-1"
                      >
                        +{editionOption.values.length - 4} more
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {finishOption && (
                <div className="grid gap-1.5">
                  <span className="text-[0.76rem] font-medium text-white/65">
                    {finishOption.name}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {finishOption.values.slice(0, 4).map((val, idx) => {
                      const active = idx === selectedFinishIdx;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setSelectedFinishIdx(idx)}
                          className={`glass-pill px-3.5 py-1.5 text-[0.8rem] font-medium ${
                            active ? "is-active" : ""
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Price + Liquid Glass CTAs */}
            <div
              className="flex flex-wrap items-center gap-3.5 pt-0.5 hero-anim-fade"
              style={{ animationDelay: "120ms" }}
            >
              {activeProduct ? (
                <>
                  <span className="font-[family-name:var(--font-display)] text-[1.45rem] font-semibold tracking-[-0.02em] text-white mr-1">
                    {formatMoney(
                      activeVariant?.price ?? activeProduct.price,
                      activeVariant?.currencyCode ?? activeProduct.currencyCode
                    )}
                  </span>

                  <button
                    type="button"
                    disabled={adding || !activeVariant || !isVariantAvailable}
                    onClick={() => void handleAddToBag()}
                    className="btn btn--primary"
                  >
                    {!isVariantAvailable
                      ? messages.product.soldOut
                      : adding
                        ? "Adding..."
                        : (messages.hero?.ctaLabel ?? "Add to bag")}
                  </button>

                  <Link
                    href={`/products/${activeProduct.handle}`}
                    className="btn btn--secondary"
                  >
                    Details
                  </Link>
                </>
              ) : (
                <Link href="/collections/all" className="btn btn--secondary">
                  {catalogStatus === "unconfigured"
                    ? "Connect Shopify store"
                    : "Browse catalog"}
                </Link>
              )}
            </div>

            {actionError && (
              <p role="alert" className="text-[0.82rem] text-[#ffd1d1]">
                {actionError}
              </p>
            )}

            {/* Quiet Feature Line */}
            <div
              className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.78rem] text-white/62 pt-0.5 hero-anim-fade"
              style={{ animationDelay: "160ms" }}
            >
              {currentView.highlights.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-3">
                  {idx > 0 && (
                    <span
                      className="w-1 h-1 rounded-full bg-white/35"
                      aria-hidden="true"
                    />
                  )}
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Right: Scroll-Scrubbed Interactive 3D Stage */}
          <div className="hero-scrub-stage relative flex flex-col items-center justify-center max-lg:order-1">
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
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / rect.width - 0.5;
                  const y = (e.clientY - rect.top) / rect.height - 0.5;
                  setLampTilt({ rx: -y * 7, ry: x * 9 });
                }}
                onMouseLeave={() => setLampTilt({ rx: 0, ry: 0 })}
                className="hero-anim-product relative w-full max-w-[400px] pb-6"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-6 rounded-full blur-[54px] bg-[#ffbe85]/35 pointer-events-none"
                />

                <div
                  className="hero-float relative aspect-[4/4.1] overflow-hidden rounded-[26px] border border-white/24 shadow-[0_28px_60px_rgba(24,3,7,0.45)] transition-transform duration-300 ease-out"
                  style={{
                    transform: `perspective(1000px) rotateX(${lampTilt.rx}deg) rotateY(${lampTilt.ry}deg)`,
                  }}
                >
                  <Image
                    src={currentView.image}
                    alt={currentView.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 400px"
                    className="object-cover"
                  />
                </div>

                <div className="glass-surface absolute -bottom-1 -left-4 sm:-left-6 flex items-center gap-3 p-2 pr-4 rounded-[18px]">
                  <div className="relative w-14 h-14 rounded-[12px] overflow-hidden shrink-0">
                    <Image
                      src={currentView.detailImage}
                      alt={currentView.detailCaption}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="grid gap-0.5">
                    <span className="text-[0.78rem] font-medium text-white">
                      {currentView.detailCaption}
                    </span>
                    <span className="text-[0.72rem] text-white/65">
                      Included in box
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Minimal Scroll Progress Cue */}
        <div className="hidden lg:flex absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 items-center gap-3 text-[0.74rem] text-white/65">
          <div className="w-[1px] h-5 bg-white/20 overflow-hidden relative rounded-full">
            <div className="scroll-cue-bar w-full h-2.5 bg-white/85 rounded-full" />
          </div>
          <span>
            {hasMultipleViews
              ? activeSlideIdx === 0
                ? "Scroll to explore"
                : "Keep scrolling"
              : "Scroll to shop"}
          </span>
          {hasMultipleViews && (
            <div className="w-12 h-[2px] rounded-full bg-white/20 overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full bg-white/85 transition-[width] duration-75"
                style={{ width: "0%" }}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
