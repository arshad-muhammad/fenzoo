"use client";

import { useState } from "react";
import { messages } from "@/lib/theme-config";

export function CrimsonBanner() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, tags: ["newsletter", "holiday-vip"] }),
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
    <section className="section-pad bg-[var(--color-bg)]">
      <div className="fenzo-container">
        <div
          className="relative overflow-hidden p-[clamp(2.75rem,6vw,5rem)] rounded-[calc(var(--radius-card)*1.4)] bg-gradient-to-br from-white/92 to-[#f6efef]/85 backdrop-blur-[20px] border border-[var(--color-border)] shadow-[0_28px_64px_rgba(109,13,29,0.08)]"
          data-scroll-enter
        >
          <div className="crimson-banner__kinetic" aria-hidden="true">
            <span>{messages.crimsonBanner.kineticText}</span>
          </div>

          <div className="relative z-[1] grid grid-cols-[1.15fr_0.85fr] max-md:grid-cols-1 items-center gap-[clamp(2rem,4vw,4rem)]">
            <div className="grid gap-[0.85rem]">
              <span className="eyebrow">{messages.crimsonBanner.eyebrow}</span>
              <h2>{messages.crimsonBanner.heading}</h2>
              <p className="text-[var(--color-ink-muted)] max-w-[42ch]">
                {messages.crimsonBanner.subheading}
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {status === "success" ? (
                <p className="px-5 py-4 rounded-[14px] bg-[var(--color-primary-soft)] text-[var(--color-primary)] font-medium">
                  {messages.crimsonBanner.success}
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-3">
                    <label htmlFor="crimson-email" className="visually-hidden">
                      {messages.crimsonBanner.emailPlaceholder}
                    </label>
                    <input
                      id="crimson-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={messages.crimsonBanner.emailPlaceholder}
                      className="flex-[1_1_220px] px-5 py-[0.92rem] rounded-[var(--radius-btn)] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] outline-none transition-all focus:border-[var(--color-primary)] focus:shadow-[0_0_0_4px_var(--color-primary-soft)]"
                    />
                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className="btn btn--primary"
                    >
                      {status === "submitting" ? "Joining..." : messages.crimsonBanner.submit}
                    </button>
                  </div>
                  {status === "error" && (
                    <p className="text-[var(--color-accent)] text-[0.86rem] mt-2">
                      {errorMsg}
                    </p>
                  )}
                </>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
