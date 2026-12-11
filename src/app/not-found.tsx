import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section-pad">
      <div
        className="fenzo-container grid justify-items-center text-center gap-[1.15rem] py-16"
        data-reveal="up"
      >
        <span className="eyebrow">404</span>
        <h1>Page not found</h1>
        <p className="text-[var(--color-ink-muted)] max-w-[44ch]">
          The page you are looking for may have moved or is no longer available.
        </p>
        <Link href="/" className="btn btn--primary">
          Return to storefront
        </Link>
      </div>
    </section>
  );
}
