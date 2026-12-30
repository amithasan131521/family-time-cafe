"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Payment = {
  id: number; method: string; amount_bdt: number; status: string;
  orders: { order_number: string; total_bdt: number } | null;
  payment_transactions: { provider_txn_id: string }[];
};

export function PaymentsTable({ payments }: { payments: Payment[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function act(id: number, approve: boolean) {
    setBusy(id); setMsg(null);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_id: id, approve }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "failed");
      setMsg(approve ? "Payment verified ✓" : "Payment rejected");
      router.refresh();
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      {msg && <p className="text-sm mb-3 text-forest">{msg}</p>}
      <div className="overflow-x-auto bg-softwhite rounded-2xl">
        <table className="w-full text-sm">
          <thead className="text-left text-charcoal/60 border-b">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Order</th>
              <th className="p-3">Method</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Txn ID</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="p-3">{p.id}</td>
                <td className="p-3">{p.orders?.order_number}</td>
                <td className="p-3 capitalize">{p.method.replace(/_/g, " ")}</td>
                <td className="p-3">৳ {p.amount_bdt}</td>
                <td className="p-3">{p.payment_transactions?.[0]?.provider_txn_id || "—"}</td>
                <td className="p-3">
                  <span className={
                    p.status === "pending" ? "text-terracotta" :
                    p.status === "verified" ? "text-forest" : "text-charcoal/60"
                  }>
                    {p.status}
                  </span>
                </td>
                <td className="p-3">
                  {p.status === "pending" ? (
                    <div className="flex gap-2">
                      <button disabled={busy === p.id}
                        onClick={() => act(p.id, true)}
                        className="rounded-full bg-forest text-cream px-3 py-1 text-xs disabled:opacity-50">
                        Verify
                      </button>
                      <button disabled={busy === p.id}
                        onClick={() => act(p.id, false)}
                        className="rounded-full bg-terracotta text-cream px-3 py-1 text-xs disabled:opacity-50">
                        Reject
                      </button>
                    </div>
                  ) : <span className="text-charcoal/40">—</span>}
                </td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr><td colSpan={7} className="p-6 text-center text-charcoal/60">No payments yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}