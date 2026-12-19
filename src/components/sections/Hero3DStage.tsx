"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NFC_DISC_SONGS, type NfcDiscSongConfig } from "@/lib/nfc-songs";

export const HERO_NFC_DISCS: NfcDiscSongConfig[] = NFC_DISC_SONGS.slice(0, 5);

interface CuteDiscTheme {
  shortSong: string;
  bgInner: string;
  bgOuter: string;
  textColor: string;
  accentColor: string;
  motif: "stars" | "bow" | "butterfly" | "flower" | "cloud";
}

const CUTE_DISC_THEMES: Record<string, CuteDiscTheme> = {
  butter: {
    shortSong: "Tera Ban Jaunga",
    bgInner: "#FFF6CC",
    bgOuter: "#F7C948",
    textColor: "#4A2E05",
    accentColor: "#D97706",
    motif: "stars",
  },
  crimson: {
    shortSong: "Tum Hi Ho",
    bgInner: "#FFD6E3",
    bgOuter: "#EB4572",
    textColor: "#4A0A20",
    accentColor: "#FFF0F5",
    motif: "bow",
  },
  violet: {
    shortSong: "Tokyo Drift",
    bgInner: "#F1E3FF",
    bgOuter: "#A16EE8",
    textColor: "#2B1055",
    accentColor: "#FFFFFF",
    motif: "butterfly",
  },
  rose: {
    shortSong: "Kesariya",
    bgInner: "#FFE0EE",
    bgOuter: "#F76BA4",
    textColor: "#540D2E",
    accentColor: "#FFF5F9",
    motif: "flower",
  },
  cobalt: {
    shortSong: "Midnight Racer",
    bgInner: "#DCF3FF",
    bgOuter: "#58ADEB",
    textColor: "#0E2F54",
    accentColor: "#FFFFFF",
    motif: "cloud",
  },
};

interface Hero3DStageProps {
  discs?: NfcDiscSongConfig[];
  dockedDiscIdx: number | null;
  flyingRequest: { targetIdx: number; seq: number } | null;
  isPlaying: boolean;
  onDiscClick: (idx: number) => void;
  onDiscLanded: (idx: number) => void;
  onPrev: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
}

function CuteDiscMotif({
  motif,
  color,
}: {
  motif: CuteDiscTheme["motif"];
  color: string;
}) {
  if (motif === "bow") {
    return (
      <g fill={color} opacity="0.92">
        <path d="M50 32c-5-7-15-8-17-2-2 5 5 10 15 6-2 4-7 10-10 14l4 2 8-12 8 12 4-2c-3-4-8-10-10-14 10 4 17-1 15-6-2-6-12-5-17 2z" />
        <circle cx="50" cy="33" r="3.2" />
        <path d="M24 55c0-2.5 2-4.5 4.2-3.5 1.8.8 1.8 2.8 0 4.8l-4.2 3.7-4.2-3.7c-1.8-2-1.8-4 0-4.8C22 50.5 24 52.5 24 55z" />
        <path d="M76 55c0-2.5 2-4.5 4.2-3.5 1.8.8 1.8 2.8 0 4.8L76 60l-4.2-3.7c-1.8-2-1.8-4 0-4.8C74 50.5 76 52.5 76 55z" />
      </g>
    );
  }
  if (motif === "butterfly") {
    return (
      <g fill={color} opacity="0.92">
        <path d="M50 34c-4-9-16-12-18-4-2 6 6 11 15 8-6 2-11 8-8 13 3 4 9 0 11-7 2 7 8 11 11 7 3-5-2-11-8-13 9 3 17-2 15-8-2-8-14-5-18 4z" />
        <path d="M23 52l1.8 4.2 4.2 1.8-4.2 1.8L23 64l-1.8-4.2-4.2-1.8 4.2-1.8z" />
        <path d="M77 52l1.8 4.2 4.2 1.8-4.2 1.8L77 64l-1.8-4.2-4.2-1.8 4.2-1.8z" />
      </g>
    );
  }
  if (motif === "flower") {
    return (
      <g fill={color} opacity="0.92">
        <circle cx="50" cy="24" r="5" />
        <circle cx="58" cy="29" r="5" />
        <circle cx="55" cy="38" r="5" />
        <circle cx="45" cy="38" r="5" />
        <circle cx="42" cy="29" r="5" />
        <circle cx="50" cy="31.5" r="3.6" fill="#FFE066" />
        <circle cx="24" cy="54" r="2.6" />
        <circle cx="76" cy="54" r="2.6" />
      </g>
    );
  }
  if (motif === "cloud") {
    return (
      <g fill={color} opacity="0.92">
        <path d="M37 36h25a6 6 0 0 0 1-11.9A8.5 8.5 0 0 0 46.5 22a7 7 0 0 0-12.3 5.2A5 5 0 0 0 37 36z" />
        <path d="M25 53l1.6 3.6 3.6 1.6-3.6 1.6L25 63.4l-1.6-3.6-3.6-1.6 3.6-1.6z" />
        <path d="M75 53l1.6 3.6 3.6 1.6-3.6 1.6L75 63.4l-1.6-3.6-3.6-1.6 3.6-1.6z" />
      </g>
    );
  }
  return (
    <g fill={color} opacity="0.92">
      <path d="M50 20l2.4 6.2 6.6.4-5.1 4.2 1.7 6.4L50 33.6l-5.6 3.6 1.7-6.4-5.1-4.2 6.6-.4z" />
      <path d="M24 52l1.6 3.8 3.8 1.6-3.8 1.6L24 62.8l-1.6-3.8-3.8-1.6 3.8-1.6z" />
      <path d="M76 52l1.6 3.8 3.8 1.6-3.8 1.6L76 62.8l-1.6-3.8-3.8-1.6 3.8-1.6z" />
    </g>
  );
}

function getDiscShortSong(disc: NfcDiscSongConfig): string {
  const fromTrack = disc.trackTitle.split("·")[0]?.trim();
  if (fromTrack) return fromTrack;
  return (CUTE_DISC_THEMES[disc.id] ?? CUTE_DISC_THEMES.butter).shortSong;
}

function VinylDiscVisual({
  disc,
  spinning = false,
  showSong = true,
  className = "",
}: {
  disc: NfcDiscSongConfig;
  spinning?: boolean;
  showSong?: boolean;
  className?: string;
}) {
  const theme = CUTE_DISC_THEMES[disc.id] ?? CUTE_DISC_THEMES.butter;
  const songText = getDiscShortSong(disc);
  const arcId = `disc-song-${disc.id}-${showSong ? "full" : "mini"}`;

  return (
    <div className={`relative rounded-full select-none ${className}`}>
      <div
        className={`relative w-full h-full rounded-full ${
          spinning ? "animate-vinyl-spin" : ""
        }`}
      >
        <Image
          src="/images/nfc-vinyl-ring-v2.png"
          alt={`${theme.shortSong} NFC vinyl disc`}
          fill
          sizes="220px"
          className="object-cover rounded-full pointer-events-none"
        />

        <svg
          viewBox="0 0 100 100"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[54%] h-[54%] pointer-events-none drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`${arcId}-grad`} cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor={theme.bgInner} />
              <stop offset="100%" stopColor={theme.bgOuter} />
            </radialGradient>
            <path id={arcId} d="M 16,54 A 34,34 0 0,0 84,54" />
          </defs>

          <circle
            cx="50"
            cy="50"
            r="47"
            fill={`url(#${arcId}-grad)`}
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="2"
          />
          <circle
            cx="50"
            cy="50"
            r="41"
            fill="none"
            stroke={theme.accentColor}
            strokeWidth="0.9"
            strokeDasharray="2.5 2.5"
            opacity="0.7"
          />

          <CuteDiscMotif motif={theme.motif} color={theme.accentColor} />

          {showSong && (
            <text
              fill={theme.textColor}
              fontSize="8.8"
              fontWeight="800"
              letterSpacing="0.4"
              textAnchor="middle"
            >
              <textPath href={`#${arcId}`} startOffset="50%">
                {songText}
              </textPath>
            </text>
          )}
        </svg>
      </div>

      <span
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[17%] h-[17%] rounded-full border border-black/25 shadow-sm pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 35% 35%, #ffffff 0%, #cfd5dc 55%, #8f99a3 100%)",
        }}
      />
    </div>
  );
}

export function Hero3DStage({
  discs = HERO_NFC_DISCS,
  dockedDiscIdx,
  flyingRequest,
  isPlaying,
  onDiscClick,
  onDiscLanded,
  onPrev,
  onTogglePlay,
  onNext,
}: Hero3DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const platterRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const onLandedRef = useRef(onDiscLanded);

  useEffect(() => {
    onLandedRef.current = onDiscLanded;
  }, [onDiscLanded]);

  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [flightState, setFlightState] = useState<{
    idx: number;
    left: number;
    top: number;
    size: number;
    dx: number;
    dy: number;
    scale: number;
    active: boolean;
  } | null>(null);

  useLayoutEffect(() => {
    if (!flyingRequest) return;
    const stageEl = stageRef.current;
    const platterEl = platterRef.current;
    const slotEl = slotRefs.current[flyingRequest.targetIdx];

    if (!stageEl || !platterEl || !slotEl) {
      onLandedRef.current(flyingRequest.targetIdx);
      return;
    }

    const stageRect = stageEl.getBoundingClientRect();
    const slotRect = slotEl.getBoundingClientRect();
    const platterRect = platterEl.getBoundingClientRect();

    const startCenterX = slotRect.left - stageRect.left + slotRect.width / 2;
    const startCenterY = slotRect.top - stageRect.top + slotRect.height / 2;
    const endCenterX = platterRect.left - stageRect.left + platterRect.width / 2;
    const endCenterY = platterRect.top - stageRect.top + platterRect.height / 2;

    const dx = endCenterX - startCenterX;
    const dy = endCenterY - startCenterY;
    const scale = platterRect.height / Math.max(1, slotRect.width);

    const frameStart = window.requestAnimationFrame(() => {
      setFlightState({
        idx: flyingRequest.targetIdx,
        left: slotRect.left - stageRect.left,
        top: slotRect.top - stageRect.top,
        size: slotRect.width,
        dx,
        dy,
        scale,
        active: false,
      });

      window.requestAnimationFrame(() => {
        setFlightState((prev) => (prev ? { ...prev, active: true } : null));
      });
    });

    const timer = window.setTimeout(() => {
      setFlightState(null);
      onLandedRef.current(flyingRequest.targetIdx);
    }, 540);

    return () => {
      window.cancelAnimationFrame(frameStart);
      window.clearTimeout(timer);
    };
  }, [flyingRequest]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 10 });
  };

  const dockedDisc = dockedDiscIdx !== null ? (discs[dockedDiscIdx] ?? null) : null;
  const flyingIdx = flightState ? flightState.idx : null;
  const activeGlow = dockedDisc?.glow ?? "rgba(232, 184, 230, 0.5)";

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="relative w-full max-w-[520px] flex flex-col items-center gap-3.5 select-none"
    >
      {/* Floating 3D-Tilt Speaker Cutout with Ambient Glow & Acoustic Rings */}
      <div className="relative flex items-center justify-center">
        {/* Dynamic Ambient Glow Halo */}
        <div
          aria-hidden="true"
          className="absolute w-[290px] h-[290px] rounded-full blur-[54px] transition-all duration-700 pointer-events-none"
          style={{
            background: isPlaying
              ? `radial-gradient(circle, ${activeGlow} 0%, rgba(255,255,255,0.08) 45%, transparent 72%)`
              : "radial-gradient(circle, rgba(232,184,230,0.28) 0%, transparent 68%)",
            opacity: isPlaying ? 0.52 : 0.34,
          }}
        />

        {/* Subtle Acoustic Rings when Playing */}
        {isPlaying && (
          <>
            <span
              aria-hidden="true"
              className="acoustic-ring w-[230px] h-[230px]"
            />
            <span
              aria-hidden="true"
              className="acoustic-ring acoustic-ring--delay w-[230px] h-[230px]"
            />
          </>
        )}

        <div
          className="hero-float transition-transform duration-300 ease-out"
          style={{
            transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <div className="relative w-[196px] sm:w-[218px] xl:w-[240px] aspect-[518/632] shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-player-cutout.png"
              alt="Magnetic NFC Vinyl Speaker"
              className="w-full h-full object-contain drop-shadow-[0_28px_46px_rgba(22,4,20,0.52)] pointer-events-none"
            />

            <div
              ref={platterRef}
              style={{
                left: "54.15%",
                top: "45.65%",
                width: "41.8%",
                transform: "translate(-50%, -50%) scaleX(0.945)",
              }}
              className="absolute aspect-square pointer-events-none"
            >
              {dockedDisc && (
                <VinylDiscVisual
                  disc={dockedDisc}
                  spinning={isPlaying}
                  className="w-full h-full drop-shadow-[0_4px_12px_rgba(0,0,0,0.42)]"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sculpted Frosted Liquid-Glass Sound Dock */}
      <div className="glass-surface w-full rounded-[26px] p-3.5 sm:p-4 grid gap-3">
        {/* Top Row: Transport Controls + Now Playing Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous NFC disc"
              className="glass-icon-btn w-9 h-9"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause music" : "Play music"}
              className="glass-icon-btn glass-icon-btn--bright w-10 h-10"
            >
              {isPlaying ? (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z" />
                </svg>
              ) : (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="translate-x-[1px]"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Next NFC disc"
              className="glass-icon-btn w-9 h-9"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.08] border border-white/14 text-[0.76rem] text-white/88">
            {isPlaying ? (
              <span
                className="inline-flex items-end gap-[2.5px] h-3 text-[var(--color-accent)]"
                aria-hidden="true"
              >
                <span className="eq-bar" style={{ animationDelay: "0ms" }} />
                <span className="eq-bar" style={{ animationDelay: "180ms" }} />
                <span className="eq-bar" style={{ animationDelay: "340ms" }} />
                <span className="eq-bar" style={{ animationDelay: "120ms" }} />
              </span>
            ) : (
              <span className="w-2 h-2 rounded-full bg-white/45" />
            )}
            <span className="font-medium truncate max-w-[18ch]">
              {dockedDisc ? getDiscShortSong(dockedDisc) : "Tap a disc to play"}
            </span>
          </div>
        </div>

        {/* 5 Interactive NFC Discs */}
        <div className="w-full grid grid-cols-5 max-sm:grid-cols-3 gap-2">
          {discs.map((disc, idx) => {
            const theme = CUTE_DISC_THEMES[disc.id] ?? CUTE_DISC_THEMES.butter;
            const songText = getDiscShortSong(disc);
            const isDocked = dockedDiscIdx === idx;
            const isFlyingThis = flyingIdx === idx;
            const isActive = isDocked && isPlaying;

            return (
              <button
                key={disc.id}
                type="button"
                onClick={() => onDiscClick(idx)}
                title={disc.trackTitle}
                className="group flex flex-col items-center gap-1.5 cursor-pointer bg-transparent border-0 p-0"
              >
                <div
                  ref={(el) => {
                    slotRefs.current[idx] = el;
                  }}
                  className={`relative w-[46px] h-[46px] xl:w-[52px] xl:h-[52px] rounded-full transition-transform duration-300 ${
                    !isDocked && !isFlyingThis
                      ? "group-hover:-translate-y-1.5 group-hover:scale-105"
                      : ""
                  }`}
                >
                  <span
                    className={`absolute inset-0 rounded-full border transition-opacity duration-300 ${
                      isDocked
                        ? "border-white/55 bg-white/10 opacity-100"
                        : "border-white/20 opacity-0"
                    }`}
                  />

                  {!isDocked && !isFlyingThis && (
                    <VinylDiscVisual
                      disc={disc}
                      className="w-full h-full drop-shadow-[0_8px_14px_rgba(22,4,20,0.38)]"
                    />
                  )}
                </div>

                <span
                  className={`glass-pill w-full px-2 py-1 text-[0.68rem] font-medium ${
                    isActive
                      ? "is-active"
                      : isDocked
                        ? "!bg-white/22 !text-white !border-white/50"
                        : ""
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: theme.bgOuter }}
                  />
                  <span className="truncate">{songText}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Smooth Flying NFC Disc Overlay */}
      {flightState && (
        <div
          style={{
            left: `${flightState.left}px`,
            top: `${flightState.top}px`,
            width: `${flightState.size}px`,
            height: `${flightState.size}px`,
            transform: flightState.active
              ? `translate3d(${flightState.dx}px, ${flightState.dy}px, 0) scaleX(${
                  flightState.scale * 0.945
                }) scaleY(${flightState.scale}) rotate(360deg)`
              : "translate3d(0px, 0px, 0) scale(1) rotate(0deg)",
            transition: "transform 530ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="absolute z-30 pointer-events-none"
        >
          <VinylDiscVisual
            disc={discs[flightState.idx] ?? HERO_NFC_DISCS[flightState.idx]}
            className="w-full h-full drop-shadow-[0_18px_30px_rgba(22,4,20,0.5)]"
          />
        </div>
      )}
    </div>
  );
}
