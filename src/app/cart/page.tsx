"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { messages, themeSettings } from "@/lib/theme-config";

export default function CartPage() {
  const { cart, updateItemQuantity, removeItem, updateNote, formatMoney, checkout } =
    useStore();
  const [checkedOutOrder, setCheckedOutOrder] = useState<string | null>(null);

  const handleCheckout = async () => {
    const result = await checkout();
    setCheckedOutOrder(result.orderNumber || "STANDALONE");
  };

  return (
    <section className="section-pad">
      <div className="fenzo-container">
        <h1 className="mb-8">{messages.cart.title}</h1>

        {checkedOutOrder ? (
          <div className="py-16 grid gap-4 justify-items-start">
            <span className="eyebrow">
              {checkedOutOrder !== "STANDALONE"
                ? `Order ${checkedOutOrder}`
                : "Order Confirmed"}
            </span>
            <h2>Wrapped &amp; queued for 24h dispatch</h2>
            <p className="text-[var(--color-ink-muted)] max-w-[46ch]">
              {checkedOutOrder !== "STANDALONE"
                ? "Your order has been persisted to MySQL via the Express backend."
                : "Your standalone checkout simulation completed. Start the Express + MySQL backend to persist orders in MySQL."}
            </p>
            <Link href="/collections/all" className="btn btn--primary">
              {messages.cart.continueShopping}
            </Link>
          </div>
        ) : cart.items.length > 0 ? (
          <div>
            <div className="border-t border-[var(--color-border)]">
              {cart.items.map((item) => (
                <div
                  key={item.key}
                  className="grid grid-cols-[96px_1fr_auto_auto] max-md:grid-cols-[76px_1fr] items-center gap-6 py-[1.35rem] border-b border-[var(--color-border)]"
                >
                  <Link href={item.url}>
                    {item.image ? (
                      <Image
                        src={cloudinaryUrl(item.image, { width: 240 })}
                        alt={item.title}
                        width={96}
                        height={118}
                        className="w-24 h-[118px] max-md:w-[76px] max-md:h-[94px] object-cover rounded-[12px] bg-[var(--color-surface-alt)]"
                      />
                    ) : (
                      <div className="w-24 h-[118px] rounded-[12px] bg-[var(--color-surface-alt)]" />
                    )}
                  </Link>

                  <div className="grid gap-1">
                    <Link href={item.url} className="font-medium text-[1.05rem]">
                      {item.title}
                    </Link>
                    {item.variantTitle && (
                      <span className="text-[0.88rem] text-[var(--color-ink-muted)]">
                        {item.variantTitle}
                      </span>
                    )}
                    <span className="text-[0.88rem] text-[var(--color-ink-muted)]">
                      {formatMoney(item.price)}
                    </span>
                  </div>

                  <div className="grid gap-[0.35rem] justify-items-center">
                    <label htmlFor={`updates_${item.key}`} className="visually-hidden">
                      {messages.cart.quantity}
                    </label>
                    <input
                      id={`updates_${item.key}`}
                      type="number"
                      min={0}
                      value={item.quantity}
                      onChange={(e) =>
                        void updateItemQuantity(
                          item.key,
                          Math.max(0, parseInt(e.target.value, 10) || 0)
                        )
                      }
                      className="w-[72px] p-[0.45rem] text-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)]"
                    />
                    <button
                      type="button"
                      onClick={() => void removeItem(item.key)}
                      className="text-[0.8rem] text-[var(--color-ink-muted)] underline bg-transparent border-0 cursor-pointer"
                    >
                      {messages.cart.remove}
                    </button>
                  </div>

                  <div>
                    <strong>{formatMoney(item.price * item.quantity)}</strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 max-md:grid-cols-1 gap-10 mt-10 items-start">
              {themeSettings.showGiftNote && (
                <div className="grid gap-2">
                  <label htmlFor="CartNote" className="text-[0.9rem] font-medium">
                    {messages.cart.noteLabel}
                  </label>
                  <textarea
                    id="CartNote"
                    rows={3}
                    value={cart.note}
                    onChange={(e) => void updateNote(e.target.value)}
                    placeholder={messages.cart.notePlaceholder}
                    className="p-[0.85rem] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)]"
                  />
                </div>
              )}

              <div className="p-7 rounded-[var(--radius-card)] bg-[var(--color-surface)] border border-[var(--color-border)] grid gap-[0.85rem]">
                <div className="flex justify-between text-[1.2rem]">
                  <span>{messages.cart.subtotal}</span>
                  <strong>{formatMoney(cart.totalPrice)}</strong>
                </div>
                <p className="text-[0.86rem] text-[var(--color-ink-muted)]">
                  {messages.cart.taxesAndShipping}
                </p>
                <div className="flex gap-3 flex-wrap mt-2">
                  <Link href="/collections/all" className="btn btn--secondary">
                    {messages.cart.continueShopping}
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleCheckout()}
                    className="btn btn--primary"
                  >
                    {messages.cart.checkout}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-16 grid gap-4 justify-items-start">
            <h2>{messages.cart.emptyTitle}</h2>
            <p className="text-[var(--color-ink-muted)]">{messages.cart.emptySubtitle}</p>
            <Link href="/collections/all" className="btn btn--primary">
              {messages.cart.continueShopping}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
