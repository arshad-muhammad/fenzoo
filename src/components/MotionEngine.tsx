"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { themeSettings } from "@/lib/theme-config";

export function MotionEngine() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!themeSettings.enableAnimations || reducedMotion) {
      root.classList.remove("motion-ready");
      return;
    }

    root.classList.add("motion-ready");

    let observer: IntersectionObserver | null = null;

    const initReveals = () => {
      const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
      if (!els.length) return;

      if (!("IntersectionObserver" in window)) {
        els.forEach((el) => el.classList.add("is-visible"));
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
      );

      els.forEach((el) => {
        if (!el.classList.contains("is-visible")) {
          observer?.observe(el);
        }
      });
    };

    let ticking = false;

    const updateScrollMotion = () => {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      root.style.setProperty("--scroll-progress", progress.toFixed(4));

      const vh = window.innerHeight;

      document.querySelectorAll<HTMLElement>("[data-scroll-scrub]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        const total = rect.height - vh;
        const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
        el.style.setProperty("--p", p.toFixed(4));
      });

      document.querySelectorAll<HTMLElement>("[data-scroll-enter]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        const raw = (vh - rect.top) / (vh + rect.height * 0.45);
        const p = Math.min(1, Math.max(0, raw));
        el.style.setProperty("--enter-p", p.toFixed(4));
      });

      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || "0.12");
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
        const shift = Math.max(-56, Math.min(56, centerOffset * speed * -0.24));
        el.style.setProperty("--parallax-y", `${shift.toFixed(2)}px`);
      });
    };

    const requestScrollTick = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollMotion);
      }
    };

    window.addEventListener("scroll", requestScrollTick, { passive: true });
    window.addEventListener("resize", requestScrollTick, { passive: true });

    // Re-scan reveals after route changes
    const timer = window.setTimeout(() => {
      initReveals();
      updateScrollMotion();
    }, 20);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", requestScrollTick);
      window.removeEventListener("resize", requestScrollTick);
      observer?.disconnect();
    };
  }, [pathname]);

  if (!themeSettings.enableScrollProgress) {
    return null;
  }

  return <div className="scroll-progress" aria-hidden="true" />;
}
