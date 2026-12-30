"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function PaymentPanel({
  orderId, amount, bkashNumber, nagadNumber, bankAccount,
}: {
  orderId: number;
  amount: number;
  bkashNumber: string;
  nagadNumber: string;
  bankAccount: string;
}) {
  const [method, setMethod] = useState("bkash");
  const [txn, setTxn] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const router = useRouter();

  async function submit() {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: orderId, method, provider_txn_id: txn || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "failed");
      setMsg("Payment submitted — awaiting staff verification.");
      setTimeout(() => router.refresh(), 800);
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  }

  const numbers: Record<string, string> = {
    bkash: bkashNumber,
    nagad: nagadNumber,
    bank_transfer: bankAccount,
    cash_counter: "Pay at the counter when you arrive",
  };
  const currentTarget = numbers[method] || "";

  return (
    <div className="bg-cream rounded-xl p-6">
      <h2 className="font-display text-2xl mb-2">Complete Payment</h2>
      <p className="text-charcoal/70 text-sm mb-4">
        Pay <strong>৳ {amount.toFixed(0)}</strong> using the method below, then enter your transaction ID.
        Your order is confirmed only after staff verification.
      </p>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          ["bkash", "bKash"],
          ["nagad", "Nagad"],
          ["bank_transfer", "Bank Transfer"],
          ["cash_counter", "Cash at Counter"],
        ].map(([v, l]) => (
          <button
            key={v}
            onClick={() => setMethod(v)}
            className={`rounded-lg border px-3 py-2 text-sm ${method === v ? "bg-forest text-cream border-forest" : "bg-white"}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="bg-white border border-bamboo/40 rounded-lg p-4 mb-4">
        <p className="text-xs text-charcoal/60 uppercase tracking-wide mb-1">Send payment to:</p>
        <p className="font-mono text-lg font-bold text-forest break-all">{currentTarget || "Not configured"}</p>
        <p className="text-xs text-charcoal/60 mt-2">
          Amount: <strong>৳ {amount.toFixed(0)}</strong>
        </p>
      </div>

      <input
        value={txn}
        onChange={(e) => setTxn(e.target.value)}
        placeholder="Transaction ID (e.g. TXN123ABC)"
        className="w-full border rounded-lg px-4 py-2 mb-4"
      />
      <button
        onClick={submit}
        disabled={loading}
        className="w-full rounded-full bg-terracotta text-cream py-3 font-medium disabled:opacity-50"
      >
        {loading ? "Submitting…" : "Submit Payment"}
      </button>
      {msg && <p className="text-sm mt-3 text-forest">{msg}</p>}
    </div>
  );
}