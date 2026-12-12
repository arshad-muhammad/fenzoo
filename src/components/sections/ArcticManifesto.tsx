"use client";

import Image from "next/image";
import { useState } from "react";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { messages } from "@/lib/theme-config";

export function ArcticManifesto() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const manifestoCopy = messages.manifesto ?? {
    leftCopy: ["FENZO WAS BORN FOR", "TACTILE RITUALS, NOT", "JUST BACKGROUND NOISE"],
    protocolTag: "[ PROTOCOL: EDITION_01 ]",
    rightCopy: ["FOR THOSE WHO", "CURATE THEIR SPACE"],
    headlineLines: ["BUILT FOR SOUND", "MADE TO GLOW", "CRAFTED TO GIFT"],
    copyrightLine: "©2026 FENZO ATELIER",
    rightsLine: "ALL RIGHTS RESERVED",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, tags: ["newsletter", "series-01"] }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Please enter a valid email address.");
        return;
      }
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
      setErrorMsg("Unable to subscribe right now.");
    }
  };

  return (
    <section
      className="relative w-full overflow-hidden pt-16 pb-12"
      style={{
        background: "linear-gradient(180deg, #4b5e71 0%, #3d4f61 45%, #334353 100%)",
      }}
    >
      {/* Atmospheric Horizon Backdrop */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-[78%] opacity-75">
          <Image
            src={cloudinaryUrl("/images/footer-arctic-horizon.jpg", { width: 1600 })}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-bottom"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, #4b5e71 0%, rgba(75,94,113,0.45) 35%, rgba(51,67,83,0.45) 82%, #334353 100%)",
            }}
          />
        </div>

        {/* Oversized Blurred Watermark */}
        <div
          className="absolute left-1/2 top-[24%] -translate-x-1/2 flex items-center gap-6 opacity-[0.14] blur-[4px] -rotate-3"
          aria-hidden="true"
        >
          <Image
            src="/images/fenzo-ghost.png"
            alt=""
            width={240}
            height={208}
            className="w-[clamp(7rem,16vw,14rem)] h-auto object-contain"
          />
          <span className="fenzo-wordmark text-[clamp(8.5rem,21vw,19rem)] text-white whitespace-nowrap">
            fenzo
          </span>
        </div>
      </div>

      <div className="fenzo-container relative z-10 min-h-[540px] max-md:min-h-[460px] flex flex-col justify-between gap-14">
        {/* Top Micro Editorial Callouts */}
        <div
          className="flex flex-wrap justify-between items-start gap-8 pt-6"
          data-reveal="up"
        >
          <div className="grid gap-3 max-w-[260px]">
            <div className="grid gap-0.5">
              {manifestoCopy.leftCopy.map((line) => (
                <span key={line} className="mono-meta !text-[0.65rem] text-white/85">
                  {line}
                </span>
              ))}
            </div>
            <span className="mono-meta !text-[0.62rem] text-white/60">
              {manifestoCopy.protocolTag}
            </span>
          </div>

          <div className="grid gap-0.5 text-right max-sm:text-left">
            {manifestoCopy.rightCopy.map((line) => (
              <span key={line} className="mono-meta !text-[0.65rem] text-white/85">
                {line}
              </span>
            ))}
          </div>
        </div>

        {/* Middle-Right Compact VIP Drop Signup */}
        <div className="flex justify-end max-md:justify-start" data-reveal="up">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-[400px] p-4 rounded-[6px] bg-[#1e2c39]/62 backdrop-blur-md border border-white/18 grid gap-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="mono-meta !text-[0.62rem] text-white">
                {messages.crimsonBanner.eyebrow}
              </span>
              <span className="mono-meta !text-[0.58rem] text-white/65">
                PRIORITY DISPATCH
              </span>
            </div>

            {status === "success" ? (
              <p className="font-[family-name:var(--font-mono)] text-[0.72rem] text-[#C8E6FF]">
                {messages.crimsonBanner.success}
              </p>
            ) : (
              <div className="flex gap-2">
                <label htmlFor="arctic-vip-email" className="visually-hidden">
                  {messages.crimsonBanner.emailPlaceholder}
                </label>
                <input
                  id="arctic-vip-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={messages.crimsonBanner.emailPlaceholder}
                  className="flex-1 min-w-0 px-3 py-2 rounded-[4px] bg-white/10 border border-white/22 text-[0.8rem] text-white placeholder:text-white/55 outline-none focus:border-white"
                />
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="px-4 py-2 rounded-full bg-white text-[var(--color-ink-dark)] font-[family-name:var(--font-mono)] text-[0.66rem] font-semibold tracking-[0.1em] uppercase cursor-pointer hover:bg-[#e6eff7]"
                >
                  {status === "submitting" ? "..." : messages.crimsonBanner.submit}
                </button>
              </div>
            )}
            {status === "error" && (
              <p className="font-[family-name:var(--font-mono)] text-[0.66rem] text-[#FFB4B4]">
                {errorMsg}
              </p>
            )}
          </form>
        </div>

        {/* Bottom Bold Display Statement + Barcode Mark (matching reference) */}
        <div
          className="flex flex-wrap items-end justify-between gap-8 pt-6"
          data-reveal="up"
        >
          <h2 className="!text-[clamp(2rem,4vw,3.5rem)] !leading-[0.94] tracking-[-0.025em] text-white">
            {manifestoCopy.headlineLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="mono-meta !text-[0.6rem] text-white/80">
                {manifestoCopy.copyrightLine}
              </div>
              <div className="mono-meta !text-[0.58rem] text-white/60">
                {manifestoCopy.rightsLine}
              </div>
            </div>
            {/* Crisp Barcode Graphic */}
            <svg
              width="76"
              height="26"
              viewBox="0 0 76 26"
              fill="none"
              aria-hidden="true"
              className="opacity-90"
            >
              <rect x="0" y="2" width="2" height="22" fill="#FFFFFF" />
              <rect x="4" y="2" width="1" height="22" fill="#FFFFFF" />
              <rect x="7" y="2" width="3" height="22" fill="#FFFFFF" />
              <rect x="13" y="2" width="1" height="22" fill="#FFFFFF" />
              <rect x="16" y="2" width="2" height="22" fill="#FFFFFF" />
              <rect x="21" y="2" width="4" height="22" fill="#FFFFFF" />
              <rect x="27" y="2" width="1" height="22" fill="#FFFFFF" />
              <rect x="30" y="2" width="2" height="22" fill="#FFFFFF" />
              <rect x="35" y="2" width="1" height="22" fill="#FFFFFF" />
              <rect x="38" y="2" width="3" height="22" fill="#FFFFFF" />
              <rect x="44" y="2" width="2" height="22" fill="#FFFFFF" />
              <rect x="48" y="2" width="1" height="22" fill="#FFFFFF" />
              <rect x="52" y="2" width="3" height="22" fill="#FFFFFF" />
              <rect x="57" y="2" width="2" height="22" fill="#FFFFFF" />
              <rect x="62" y="2" width="1" height="22" fill="#FFFFFF" />
              <rect x="65" y="2" width="4" height="22" fill="#FFFFFF" />
              <rect x="71" y="2" width="2" height="22" fill="#FFFFFF" />
              <rect x="75" y="2" width="1" height="22" fill="#FFFFFF" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
