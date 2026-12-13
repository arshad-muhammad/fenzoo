"use client";

import { Suspense, type ReactNode } from "react";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MotionEngine } from "./MotionEngine";
import { messages } from "@/lib/theme-config";

export function StorefrontShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="visually-hidden skip-link" href="#MainContent">
        {messages.accessibility.skipToContent}
      </a>

      <Suspense fallback={null}>
        <MotionEngine />
      </Suspense>

      <Suspense fallback={null}>
        <Header />
      </Suspense>

      <main id="MainContent" className="main-content--offset" role="main" tabIndex={-1}>
        {children}
      </main>

      <Footer />
      <CartDrawer />
    </>
  );
}
