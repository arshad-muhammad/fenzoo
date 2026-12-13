"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

export default function PasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError("Please enter the preview password.");
      return;
    }
    router.push("/");
  };

  return (
    <section data-password-page className="section-pad">
      <div
        className="fenzo-container min-h-[70dvh] grid place-content-center justify-items-center text-center gap-5"
        data-reveal="up"
      >
        <BrandLogo variant="crest" size="lg" />
        <h1>Our holiday atelier opens soon</h1>
        <p className="text-[var(--color-ink-muted)] max-w-[44ch]">
          Enter using password to preview the seasonal release.
        </p>

        <form onSubmit={handleSubmit} className="flex gap-3 flex-wrap justify-center">
          <label htmlFor="Password" className="visually-hidden">
            Enter using password
          </label>
          <input
            id="Password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            placeholder="Enter store password"
            className="min-w-[240px] px-5 py-[0.88rem] rounded-[var(--radius-btn)] border border-[var(--color-border)] bg-[var(--color-surface)]"
          />
          <button type="submit" className="btn btn--primary">
            Enter store
          </button>
        </form>

        {error && <p className="text-[var(--color-accent)] text-sm">{error}</p>}

        <p className="text-[var(--color-ink-muted)]">
          Store owner?{" "}
          <Link href="/" className="underline text-[var(--color-primary)]">
            Return to storefront
          </Link>
        </p>
      </div>
    </section>
  );
}
