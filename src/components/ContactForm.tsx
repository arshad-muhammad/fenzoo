"use client";

import { useState } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  if (status === "sent") {
    return (
      <div className="mt-6 p-5 rounded-[var(--radius-card)] bg-[var(--color-primary-soft)] text-[var(--color-primary)] font-medium">
        Thank you for reaching out. We will reply shortly.
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, message }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Unable to send message.");
        return;
      }
      setStatus("sent");
    } catch {
      setStatus("error");
      setErrorMsg("Unable to send message right now.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 w-full grid gap-4">
      <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-4">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="px-4 py-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)]"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="px-4 py-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)]"
        />
      </div>
      <input
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Phone number"
        className="px-4 py-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)]"
      />
      <textarea
        rows={4}
        required
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Message"
        className="px-4 py-3 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)]"
      />
      {status === "error" && (
        <p className="text-[var(--color-accent)] text-sm">{errorMsg}</p>
      )}
      <div>
        <button
          type="submit"
          disabled={status === "sending"}
          className="btn btn--primary"
        >
          {status === "sending" ? "Sending..." : "Send message"}
        </button>
      </div>
    </form>
  );
}
