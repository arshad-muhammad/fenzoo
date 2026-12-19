"use client";

import Image from "next/image";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { messages } from "@/lib/theme-config";

export function ArcticManifesto() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, tags: ["newsletter"] }),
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
      className="relative w-full overflow-hidden py-[clamp(4.5rem,8vw,7rem)]"
      style={{
        background:
          "linear-gradient(180deg, #360c31 0%, #2a0927 55%, #220720 100%)",
      }}
    >
      {/* Soft Horizon Backdrop */}
      <div
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-0 opacity-30 mix-blend-luminosity">
          <Image
            src={cloudinaryUrl("/images/footer-arctic-horizon.jpg", {
              width: 1600,
            })}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-bottom"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #360c31 0%, rgba(54,12,49,0.58) 45%, rgba(34,7,32,0.85) 85%, #220720 100%)",
          }}
        />
      </div>

      <div className="fenzo-container relative z-10">
        <div
          className="glass-surface max-w-[540px] mx-auto rounded-[28px] p-8 sm:p-11 text-center grid gap-6"
          data-reveal="up"
        >
          <div className="flex justify-center">
            <BrandLogo variant="mark" size="lg" />
          </div>

          <div className="grid gap-2.5">
            <h2 className="!text-[clamp(1.65rem,2.8vw,2.2rem)] tracking-[-0.025em] text-white">
              {messages.crimsonBanner.heading}
            </h2>
            <p className="text-[0.96rem] text-white/76 max-w-[36ch] mx-auto">
              {messages.crimsonBanner.subheading}
            </p>
          </div>

          {status === "success" ? (
            <p className="text-[0.94rem] font-medium text-[#d4ecff] py-2">
              {messages.crimsonBanner.success}
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center"
            >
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
                className="flex-1 min-w-[200px] px-5 py-3 rounded-full bg-white/10 border border-white/22 text-[0.9rem] text-white placeholder:text-white/50 outline-none focus:border-white/55 focus:bg-white/14 transition-colors"
              />
              <button
                type="submit"
                disabled={status === "submitting"}
                className="btn btn--primary max-sm:w-full"
              >
                {status === "submitting"
                  ? "Subscribing..."
                  : messages.crimsonBanner.submit}
              </button>
            </form>
          )}

          {status === "error" && (
            <p className="text-[0.84rem] text-[#ffb8b8]">{errorMsg}</p>
          )}
        </div>
      </div>
    </section>
  );
}
