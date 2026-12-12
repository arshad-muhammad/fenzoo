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
  { badgeClass: string; imgSize: number; textClass: string; gapClass: string }
> = {
  sm: {
    badgeClass: "w-7 h-8 px-1 pt-1.5 pb-1 !rounded-b-[4px]",
    imgSize: 22,
    textClass: "text-[1.35rem]",
    gapClass: "gap-2",
  },
  md: {
    badgeClass: "w-9 h-[42px] px-1.5 pt-2 pb-1.5 !rounded-b-[5px]",
    imgSize: 28,
    textClass: "text-[1.7rem]",
    gapClass: "gap-2.5",
  },
  lg: {
    badgeClass: "w-11 h-[52px] px-1.5 pt-2.5 pb-1.5 !rounded-b-[6px]",
    imgSize: 34,
    textClass: "text-[2.15rem]",
    gapClass: "gap-3",
  },
};

const CREST_SIZES: Record<
  BrandLogoSize,
  { boxClass: string; imgSize: number; textClass: string }
> = {
  sm: {
    boxClass: "w-[58px] h-[74px] px-2 pt-3 pb-2 gap-1",
    imgSize: 36,
    textClass: "text-[0.82rem]",
  },
  md: {
    boxClass: "w-[74px] h-[94px] px-2.5 pt-4 pb-2.5 gap-1.5",
    imgSize: 46,
    textClass: "text-[1.05rem]",
  },
  lg: {
    boxClass: "w-[96px] h-[120px] px-3 pt-5 pb-3 gap-2",
    imgSize: 60,
    textClass: "text-[1.32rem]",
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
        className={`fenzo-arch-badge inline-flex flex-col items-center justify-end select-none ${cfg.boxClass} ${className}`}
      >
        <Image
          src="/images/fenzo-ghost.png"
          alt={brandText}
          width={cfg.imgSize}
          height={Math.round(cfg.imgSize * 0.87)}
          className="object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.22)]"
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
      <span
        className={`fenzo-arch-badge inline-flex items-center justify-center shrink-0 select-none ${cfg.badgeClass} ${className}`}
      >
        <Image
          src="/images/fenzo-ghost.png"
          alt={brandText}
          width={cfg.imgSize}
          height={Math.round(cfg.imgSize * 0.87)}
          className="object-contain"
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center select-none ${cfg.gapClass} ${className}`}>
      <span
        className={`fenzo-arch-badge inline-flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 ${cfg.badgeClass}`}
      >
        <Image
          src="/images/fenzo-ghost.png"
          alt=""
          width={cfg.imgSize}
          height={Math.round(cfg.imgSize * 0.87)}
          className="object-contain"
        />
      </span>
      {showWordmark && (
        <span className={`fenzo-wordmark text-white ${cfg.textClass}`}>
          {brandText}
        </span>
      )}
    </span>
  );
}
