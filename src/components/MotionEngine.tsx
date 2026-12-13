"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { themeSettings } from "@/lib/theme-config";

export function MotionEngine() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!themeSettings.enableAnimations || reducedMotion) {
      root.classList.remove("motion-ready");
      return;
    }

    root.classList.add("motion-ready");

    const vh = () => window.innerHeight || 800;

    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add("is-visible");
                  observer?.unobserve(entry.target);
                }
              });
            },
            { threshold: 0.01, rootMargin: "80px 0px 80px 0px" }
          )
        : null;

    const observeElement = (el: HTMLElement) => {
      if (el.classList.contains("is-visible")) return;

      const rect = el.getBoundingClientRect();
      // Reveal immediately if already within or above the current viewport
      if (rect.top < vh() + 80 && rect.bottom > -80) {
        el.classList.add("is-visible");
        return;
      }

      if (observer) {
        observer.observe(el);
      } else {
        el.classList.add("is-visible");
      }
    };

    const scanReveals = (scope: ParentNode = document) => {
      const els = scope.querySelectorAll<HTMLElement>("[data-reveal]");
      els.forEach(observeElement);
    };

    let ticking = false;

    const updateScrollMotion = () => {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      root.style.setProperty("--scroll-progress", progress.toFixed(4));

      const viewportH = window.innerHeight;

      document
        .querySelectorAll<HTMLElement>("[data-scroll-scrub]")
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          const total = rect.height - viewportH;
          const p =
            total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
          el.style.setProperty("--p", p.toFixed(4));
        });

      document
        .querySelectorAll<HTMLElement>("[data-scroll-enter]")
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          const raw = (viewportH - rect.top) / (viewportH + rect.height * 0.45);
          const p = Math.min(1, Math.max(0, raw));
          el.style.setProperty("--enter-p", p.toFixed(4));
        });

      document
        .querySelectorAll<HTMLElement>("[data-parallax]")
        .forEach((el) => {
          const speed = parseFloat(el.dataset.parallax || "0.12");
          const rect = el.getBoundingClientRect();
          const centerOffset = rect.top + rect.height * 0.5 - viewportH * 0.5;
          const shift = Math.max(
            -56,
            Math.min(56, centerOffset * speed * -0.24)
          );
          el.style.setProperty("--parallax-y", `${shift.toFixed(2)}px`);
        });
    };

    const requestScrollTick = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollMotion);
      }
    };

    // Observe newly streamed Suspense chunks, search results, and paginated cards
    const mutationObserver = new MutationObserver((mutations) => {
      let hasNewRevealOrParallax = false;
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          const el = node as HTMLElement;
          if (el.hasAttribute("data-reveal")) {
            observeElement(el);
            hasNewRevealOrParallax = true;
          }
          if (el.querySelector("[data-reveal]")) {
            scanReveals(el);
            hasNewRevealOrParallax = true;
          }
          if (
            el.hasAttribute("data-parallax") ||
            el.hasAttribute("data-scroll-scrub") ||
            el.querySelector("[data-parallax], [data-scroll-scrub]")
          ) {
            hasNewRevealOrParallax = true;
          }
        }
      }
      if (hasNewRevealOrParallax) {
        requestScrollTick();
      }
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    window.addEventListener("scroll", requestScrollTick, { passive: true });
    window.addEventListener("resize", requestScrollTick, { passive: true });

    // Initial scan & scroll calculation
    scanReveals();
    updateScrollMotion();
    const rafId = window.requestAnimationFrame(() => {
      scanReveals();
      updateScrollMotion();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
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
