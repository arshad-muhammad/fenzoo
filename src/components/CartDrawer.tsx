"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { messages, themeSettings } from "@/lib/theme-config";

export function CartDrawer() {
  const {
    cart,
    isDrawerOpen,
    closeDrawer,
    updateItemQuantity,
    removeItem,
    updateNote,
    formatMoney,
    checkout,
  } = useStore();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [checkoutOrder, setCheckoutOrder] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [isDrawerOpen]);

  const handleClose = () => {
    setCheckoutOrder(null);
    closeDrawer();
  };

  const thresholdCents = themeSettings.freeShippingThreshold * 100;
  const shippingPct = Math.min(100, Math.round((cart.totalPrice / thresholdCents) * 100));
  const shippingRemaining = Math.max(0, thresholdCents - cart.totalPrice);

  const handleCheckout = async () => {
    const result = await checkout();
    setCheckoutOrder(result.orderNumber || "STANDALONE");
  };

  return (
    <dialog
      ref={dialogRef}
      id="cart-drawer"
      className="cart-drawer"
      aria-labelledby="cart-drawer-title"
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-[1.35rem] border-b border-[var(--color-border)]">
          <h2 id="cart-drawer-title" className="text-[1.35rem] flex items-baseline gap-2">
            {messages.cart.title}
            <span className="font-[family-name:var(--font-body)] text-[0.9rem] text-[var(--color-ink-muted)]">
              ({cart.itemCount})
            </span>
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="w-[38px] h-[38px] grid place-items-center rounded-full border border-[var(--color-border)] bg-transparent cursor-pointer transition-all duration-300 hover:bg-[var(--color-surface-alt)] hover:rotate-90"
            aria-label={messages.accessibility.close}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="px-6 py-[0.9rem] bg-[var(--color-surface-alt)] border-b border-[var(--color-border)] grid gap-2">
          <p className="text-[0.84rem] text-[var(--color-ink)]">
            {cart.totalPrice >= thresholdCents
              ? messages.cart.freeShippingUnlocked
              : messages.cart.freeShippingRemaining.replace(
                  "__AMOUNT__",
                  formatMoney(shippingRemaining)
                )}
          </p>
          <div className="w-full h-[5px] rounded-full bg-[rgba(24,36,30,0.1)] overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-[var(--ease-expo)]"
              style={{
                width: `${shippingPct}%`,
                background: "linear-gradient(90deg, #9cc2e6, #ffffff)",
              }}
            />
          </div>
        </div>

        {/* Items Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 grid gap-4 content-start">
          {checkoutOrder ? (
            <div className="text-center py-14 px-4 grid gap-3 justify-items-center">
              <span className="eyebrow">
                {checkoutOrder !== "STANDALONE"
                  ? `Order ${checkoutOrder}`
                  : "Order Confirmed"}
              </span>
              <h3>Wrapped &amp; queued for 24h dispatch</h3>
              <p className="text-[var(--color-ink-muted)] text-[0.92rem] max-w-[28ch]">
                {checkoutOrder !== "STANDALONE"
                  ? "Your order has been saved to MySQL via the Express backend."
                  : "Your order simulation is complete. Start the Express + MySQL backend to persist orders in MySQL."}
              </p>
              <button type="button" onClick={handleClose} className="btn btn--primary mt-2">
                {messages.cart.continueShopping}
              </button>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="text-center py-14 px-4 grid gap-3.5 justify-items-center">
              <BrandLogo variant="crest" size="sm" />
              <h3>{messages.cart.emptyTitle}</h3>
              <p className="text-[var(--color-ink-muted)] text-[0.92rem] max-w-[24ch]">
                {messages.cart.emptySubtitle}
              </p>
              <button type="button" onClick={handleClose} className="btn btn--primary mt-1">
                {messages.cart.continueShopping}
              </button>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.key}
                className="grid grid-cols-[76px_1fr] gap-4 pb-4 border-b border-[var(--color-border)]"
              >
                {item.image ? (
                  <Image
                    src={cloudinaryUrl(item.image, { width: 200 })}
                    alt={item.title}
                    width={76}
                    height={94}
                    className="w-[76px] h-[94px] object-cover rounded-[10px] bg-[var(--color-surface-alt)]"
                  />
                ) : (
                  <div className="w-[76px] h-[94px] rounded-[10px] bg-[var(--color-surface-alt)]" />
                )}

                <div className="grid gap-[0.35rem] content-start">
                  <div className="flex justify-between gap-2 items-start">
                    <Link
                      href={item.url}
                      onClick={closeDrawer}
                      className="font-medium text-[0.94rem] leading-[1.3] hover:text-[var(--color-primary)]"
                    >
                      {item.title}
                    </Link>
                    <span className="font-medium text-[0.9rem]">
                      {formatMoney(item.price * item.quantity)}
                    </span>
                  </div>

                  {item.variantTitle && (
                    <div className="text-[0.8rem] text-[var(--color-ink-muted)]">
                      {item.variantTitle}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-[0.35rem]">
                    <div className="inline-flex items-center border border-[var(--color-border)] rounded-full overflow-hidden">
                      <button
                        type="button"
                        onClick={() => void updateItemQuantity(item.key, item.quantity - 1)}
                        className="w-7 h-7 border-0 bg-transparent cursor-pointer"
                        aria-label={messages.cart.decreaseQuantity}
                      >
                        -
                      </button>
                      <span className="min-w-6 text-center text-[0.85rem]">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => void updateItemQuantity(item.key, item.quantity + 1)}
                        className="w-7 h-7 border-0 bg-transparent cursor-pointer"
                        aria-label={messages.cart.increaseQuantity}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeItem(item.key)}
                      className="border-0 bg-transparent text-[0.78rem] text-[var(--color-ink-muted)] underline cursor-pointer"
                    >
                      {messages.cart.remove}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.items.length > 0 && !checkoutOrder && (
          <div className="px-6 pt-5 pb-6 border-t border-[var(--color-border)] bg-[var(--color-bg)] grid gap-3">
            {themeSettings.showGiftNote && (
              <div className="grid gap-[0.35rem]">
                <label
                  htmlFor="cart-drawer-note"
                  className="text-[0.78rem] font-medium text-[var(--color-ink-muted)]"
                >
                  {messages.cart.noteLabel}
                </label>
                <textarea
                  id="cart-drawer-note"
                  rows={2}
                  value={cart.note}
                  onChange={(e) => void updateNote(e.target.value)}
                  placeholder={messages.cart.notePlaceholder}
                  className="w-full px-3 py-[0.55rem] rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] resize-none text-[0.86rem]"
                />
              </div>
            )}

            <div className="flex justify-between items-baseline text-[1.05rem]">
              <span>{messages.cart.subtotal}</span>
              <strong>{formatMoney(cart.totalPrice)}</strong>
            </div>
            <p className="text-[0.8rem] text-[var(--color-ink-muted)]">
              {messages.cart.taxesAndShipping}
            </p>

            <div className="grid grid-cols-[1fr_1.3fr] gap-[0.65rem]">
              <Link href="/cart" onClick={closeDrawer} className="btn btn--secondary">
                {messages.cart.viewCart}
              </Link>
              <button
                type="button"
                onClick={() => void handleCheckout()}
                className="btn btn--primary w-full"
              >
                {messages.cart.checkout}
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
