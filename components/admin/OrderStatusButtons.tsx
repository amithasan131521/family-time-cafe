"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function OrderStatusButtons({ orderId, current }: { orderId: number; current: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function setStatus(status: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "failed");
      }
      router.refresh();
    } finally { setBusy(false); }
  }

  const transitions: Record<string, string[]> = {
    confirmed: ["preparing"],
    preparing: ["ready"],
    ready: ["served"],
    served: ["completed"],
  };
  const next = transitions[current] || [];
  const canCancel = !["cancelled", "completed", "refunded"].includes(current);

  return (
    <>
      {next.map(s => (
        <button key={s} disabled={busy} onClick={() => setStatus(s)}
          className="rounded-full bg-forest text-cream px-3 py-1 text-xs disabled:opacity-50">
          → {s}
        </button>
      ))}
      {canCancel && (
        <button disabled={busy} onClick={() => setStatus("cancelled")}
          className="rounded-full bg-terracotta text-cream px-3 py-1 text-xs disabled:opacity-50">
          Cancel
        </button>
      )}
    </>
  );
}