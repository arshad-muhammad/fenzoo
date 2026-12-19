import Image from "next/image";
import { themeSettings } from "@/lib/theme-config";

export type BrandLogoVariant = "lockup" | "crest" | "mark" | "wordmark";
export type BrandLogoSize = "sm" | "md" | "lg";

interface BrandLogoProps {
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  className?: string;
  showWordmark?: boolean;
}

const LOCKUP_SIZES: Record<
  BrandLogoSize,
  { imgSize: number; textClass: string; gapClass: string }
> = {
  sm: {
    imgSize: 26,
    textClass: "text-[1.35rem]",
    gapClass: "gap-2",
  },
  md: {
    imgSize: 34,
    textClass: "text-[1.7rem]",
    gapClass: "gap-2.5",
  },
  lg: {
    imgSize: 46,
    textClass: "text-[2.15rem]",
    gapClass: "gap-3",
  },
};

const CREST_SIZES: Record<
  BrandLogoSize,
  { imgSize: number; textClass: string; gapClass: string }
> = {
  sm: {
    imgSize: 44,
    textClass: "text-[0.82rem]",
    gapClass: "gap-1.5",
  },
  md: {
    imgSize: 56,
    textClass: "text-[1rem]",
    gapClass: "gap-2",
  },
  lg: {
    imgSize: 72,
    textClass: "text-[1.25rem]",
    gapClass: "gap-2.5",
  },
};

export function BrandLogo({
  variant = "lockup",
  size = "md",
  className = "",
  showWordmark = true,
}: BrandLogoProps) {
  const brandText = themeSettings.brandName.toLowerCase();

  if (variant === "wordmark") {
    return (
      <span
        className={`fenzo-wordmark text-white ${LOCKUP_SIZES[size].textClass} ${className}`}
      >
        {brandText}
      </span>
    );
  }

  if (variant === "crest") {
    const cfg = CREST_SIZES[size];
    return (
      <span
        className={`inline-flex flex-col items-center justify-center select-none ${
          showWordmark ? cfg.gapClass : ""
        } ${className}`}
      >
        <Image
          src="/images/fenzo-ghost.png"
          alt={brandText}
          width={cfg.imgSize}
          height={Math.round(cfg.imgSize * 0.87)}
          className="object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.22)]"
        />
        {showWordmark && (
          <span className={`fenzo-wordmark text-white ${cfg.textClass}`}>
            {brandText}
          </span>
        )}
      </span>
    );
  }

  const cfg = LOCKUP_SIZES[size];

  if (variant === "mark") {
    return (
      <Image
        src="/images/fenzo-ghost.png"
        alt={brandText}
        width={cfg.imgSize}
        height={Math.round(cfg.imgSize * 0.87)}
        className={`object-contain shrink-0 select-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.22)] ${className}`}
      />
    );
  }

  return (
    <span className={`inline-flex items-center select-none ${cfg.gapClass} ${className}`}>
      <Image
        src="/images/fenzo-ghost.png"
        alt=""
        width={cfg.imgSize}
        height={Math.round(cfg.imgSize * 0.87)}
        className="object-contain shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.22)]"
      />
      {showWordmark && (
        <span className={`fenzo-wordmark text-white ${cfg.textClass}`}>
          {brandText}
        </span>
      )}
    </span>
  );
}
