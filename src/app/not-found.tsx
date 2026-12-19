import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function NotFound() {
  return (
    <section
      data-not-found-page
      className="relative min-h-dvh w-full overflow-hidden flex flex-col justify-between select-none"
      style={{
        background:
          "linear-gradient(180deg, #6da6df 0%, #99c4ee 32%, #d8e7fa 68%, #edf2fc 100%)",
      }}
    >
      {/* Dreamy Cloud Sky Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/not-found-sky.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-95"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(105,163,221,0.22) 0%, rgba(164,203,241,0.08) 46%, rgba(235,241,252,0.82) 78%, #edf2fc 100%)",
          }}
        />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-9 pt-5 sm:pt-7 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center group"
          aria-label="Return to FENZOO home"
        >
          <BrandLogo variant="lockup" size="sm" />
        </Link>

        <Link
          href="/collections/all"
          className="inline-flex items-center justify-center rounded-[12px] bg-white px-5 py-2.5 text-[0.84rem] font-semibold tracking-[-0.01em] text-[#1e2738] shadow-[0_10px_26px_rgba(32,62,108,0.14)] border border-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(32,62,108,0.2)]"
        >
          Shop Catalog
        </Link>
      </header>

      {/* Centerpiece: Giant 404 + Fluffy Blue Monster + Copy */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-10 sm:pb-14 pt-6">
        <div className="relative w-full max-w-[960px] flex items-center justify-center pt-[clamp(2.2rem,5.5vw,3.75rem)] pb-[clamp(0.75rem,2vw,1.5rem)]">
          {/* Giant White 404 Behind Character */}
          <div
            aria-hidden="true"
            className="flex items-center justify-center gap-[clamp(0.45rem,2.4vw,1.9rem)] font-[family-name:var(--font-brand),var(--font-body),sans-serif] font-extrabold leading-[0.82] tracking-[-0.03em] text-white/92"
            style={{
              fontSize: "clamp(9.5rem, 27vw, 21.5rem)",
              WebkitMaskImage:
                "linear-gradient(180deg, rgba(0,0,0,1) 52%, rgba(0,0,0,0.45) 88%, rgba(0,0,0,0.18) 100%)",
              maskImage:
                "linear-gradient(180deg, rgba(0,0,0,1) 52%, rgba(0,0,0,0.45) 88%, rgba(0,0,0,0.18) 100%)",
            }}
          >
            <span>4</span>
            <span>0</span>
            <span>4</span>
          </div>

          {/* Ground Contact Shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[2%] left-1/2 -translate-x-1/2 z-[5] w-[clamp(10rem,24vw,17.5rem)] h-[clamp(1.2rem,2.6vw,2rem)] rounded-full blur-[10px]"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(64, 98, 148, 0.28) 0%, rgba(64, 98, 148, 0.08) 58%, transparent 78%)",
            }}
          />

          {/* FENZOO Ghost Mascot Centered Over the 0 */}
          <div className="pointer-events-none absolute left-1/2 bottom-[2%] -translate-x-[55%] z-10 w-[clamp(13.2rem,32vw,23.5rem)]">
            <Image
              src="/images/not-found-ghost.png"
              alt="Lost FENZOO ghost mascot holding a shopping bag and scratching its head"
              width={849}
              height={807}
              priority
              className="w-full h-auto drop-shadow-[0_18px_28px_rgba(38,68,112,0.18)]"
            />
          </div>
        </div>

        {/* Copy & Primary CTA */}
        <div className="relative z-20 mt-4 sm:mt-6 flex flex-col items-center text-center">
          <h1 className="!font-[family-name:var(--font-body)] !normal-case !font-bold !text-[clamp(1.7rem,3.4vw,2.65rem)] !leading-[1.12] !tracking-[-0.025em] !text-[#1f283b]">
            Oops, i think we&rsquo;re lost
          </h1>
          <p className="mt-2 text-[0.94rem] sm:text-[1.04rem] font-medium text-[#6f7c91] max-w-[38ch]">
            Let&rsquo;s get you back somewhere familiar...
          </p>

          <Link
            href="/"
            className="mt-7 sm:mt-8 inline-flex items-center gap-2.5 rounded-[14px] bg-white px-5 py-3 text-[0.9rem] font-semibold tracking-[-0.01em] text-[#1f283b] border border-[#dce4f2] shadow-[0_12px_28px_rgba(32,58,104,0.09)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(32,58,104,0.15)]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-[#4a5568]"
            >
              <circle cx="12" cy="12" r="9.5" />
              <path d="M15 12H9" />
              <path d="M11.75 9.25L9 12l2.75 2.75" />
            </svg>
            <span>Back to home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
