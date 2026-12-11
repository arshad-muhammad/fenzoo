"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MotionEngine } from "./MotionEngine";
import { messages } from "@/lib/theme-config";

export function StorefrontShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isPasswordRoute = pathname === "/password";
  const isIndexRoute = pathname === "/";

  return (
    <>
      <a className="visually-hidden skip-link" href="#MainContent">
        {messages.accessibility.skipToContent}
      </a>

      <MotionEngine />

      {!isPasswordRoute && <Header />}

      <main
        id="MainContent"
        className={!isIndexRoute && !isPasswordRoute ? "main-content--offset" : ""}
        role="main"
        tabIndex={-1}
      >
        {children}
      </main>

      {!isPasswordRoute && <Footer />}
      {!isPasswordRoute && <CartDrawer />}
    </>
  );
}
