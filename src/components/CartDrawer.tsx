"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { messages } from "@/lib/theme-config";

export function CartDrawer() {
  const {
    cart,
    isDrawerOpen,
    isLoadingCart,
    isSyncing,
    cartError,
    clearCartError,
    closeDrawer,
    updateItemQuantity,
    removeItem,
    updateNote,
    formatMoney,
    checkout,
  } = useStore();

  const dialogRef = useRef<HTMLDialogElement>(null);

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
    clearCartError();
    closeDrawer();
  };

  const handleCheckout = async () => {
    await checkout();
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
          <h2
            id="cart-drawer-title"
            className="text-[1.35rem] flex items-baseline gap-2"
          >
            {messages.cart.title}
            <span className="font-[family-name:var(--font-body)] text-[0.9rem] text-[var(--color-ink-muted)]">
              ({cart.itemCount})
            </span>
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="glass-icon-btn w-[38px] h-[38px] hover:rotate-90"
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

        {/* Cart Error Alert */}
        {cartError && (
          <div
            role="alert"
            className="mx-6 mt-4 px-4 py-2.5 rounded-[14px] bg-white/[0.1] border border-white/24 text-[0.82rem] text-[#ffd1d1] flex items-start justify-between gap-3"
          >
            <span>{cartError}</span>
            <button
              type="button"
              onClick={clearCartError}
              className="text-white/75 hover:text-white bg-transparent border-0 p-0 cursor-pointer text-xs"
              aria-label="Dismiss error"
            >
              ✕
            </button>
          </div>
        )}

        {/* Items Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 grid gap-4 content-start">
          {isLoadingCart ? (
            <div className="grid gap-4">
              {[0, 1].map((n) => (
                <div
                  key={n}
                  className="grid grid-cols-[76px_1fr] gap-4 pb-4 border-b border-[var(--color-border)] animate-pulse"
                >
                  <div className="w-[76px] h-[94px] rounded-[12px] bg-white/10" />
                  <div className="grid gap-2 content-start">
                    <div className="h-4 w-3/4 rounded bg-white/10" />
                    <div className="h-3 w-1/3 rounded bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : cart.items.length === 0 ? (
            <div className="text-center py-14 px-4 grid gap-3.5 justify-items-center">
              <BrandLogo variant="crest" size="sm" />
              <h3>{messages.cart.emptyTitle}</h3>
              <p className="text-[var(--color-ink-muted)] text-[0.92rem] max-w-[26ch]">
                {messages.cart.emptySubtitle}
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="btn btn--primary mt-1"
              >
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
                    className="w-[76px] h-[94px] object-cover rounded-[12px] bg-[var(--color-surface-alt)]"
                  />
                ) : (
                  <div className="w-[76px] h-[94px] rounded-[12px] bg-[var(--color-surface-alt)]" />
                )}

                <div className="grid gap-[0.35rem] content-start">
                  <div className="flex justify-between gap-2 items-start">
                    <Link
                      href={item.url}
                      onClick={closeDrawer}
                      className="font-medium text-[0.94rem] leading-[1.3] hover:text-[var(--color-accent)]"
                    >
                      {item.title}
                    </Link>
                    <span className="font-medium text-[0.9rem] whitespace-nowrap">
                      {formatMoney(
                        item.price * item.quantity,
                        item.currencyCode || cart.currencyCode
                      )}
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
                        disabled={isSyncing}
                        onClick={() =>
                          void updateItemQuantity(item.key, item.quantity - 1)
                        }
                        className="w-7 h-7 border-0 bg-transparent cursor-pointer disabled:opacity-50"
                        aria-label={messages.cart.decreaseQuantity}
                      >
                        -
                      </button>
                      <span className="min-w-6 text-center text-[0.85rem]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isSyncing}
                        onClick={() =>
                          void updateItemQuantity(item.key, item.quantity + 1)
                        }
                        className="w-7 h-7 border-0 bg-transparent cursor-pointer disabled:opacity-50"
                        aria-label={messages.cart.increaseQuantity}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={isSyncing}
                      onClick={() => void removeItem(item.key)}
                      className="border-0 bg-transparent text-[0.78rem] text-[var(--color-ink-muted)] underline cursor-pointer disabled:opacity-50"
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
        {cart.items.length > 0 && (
          <div className="px-6 pt-5 pb-6 border-t border-[var(--color-border)] bg-[var(--color-bg-deep)]/60 grid gap-3">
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
                className="w-full px-3 py-[0.55rem] rounded-[12px] border border-[var(--color-border)] bg-white/[0.08] resize-none text-[0.86rem]"
              />
            </div>

            <div className="flex justify-between items-baseline text-[1.05rem]">
              <span>{messages.cart.subtotal}</span>
              <strong>
                {formatMoney(
                  cart.subtotalPrice ?? cart.totalPrice,
                  cart.currencyCode
                )}
              </strong>
            </div>
            <p className="text-[0.8rem] text-[var(--color-ink-muted)]">
              {messages.cart.taxesAndShipping}
            </p>

            <div className="grid grid-cols-[1fr_1.3fr] gap-[0.65rem]">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="btn btn--secondary"
              >
                {messages.cart.viewCart}
              </Link>
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => void handleCheckout()}
                className="btn btn--primary w-full"
              >
                {isSyncing ? "Syncing..." : messages.cart.checkout}
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
