"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Res = {
  id: number;
  date: string;
  time_slot: string;
  party_size: number;
  customer_name: string;
  phone: string;
  special_requests: string | null;
  status: string;
  created_at: string;
};

export function ReservationsTable({ reservations }: { reservations: Res[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);

  async function setStatus(id: number, status: string) {
    setBusy(id);
    try {
      const res = await fetch("/api/reservations/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        const d = await res.json();
        alert(d.error || "failed");
      }
      router.refresh();
    } finally { setBusy(null); }
  }

  return (
    <div className="overflow-x-auto bg-softwhite rounded-2xl">
      <table className="w-full text-sm">
        <thead className="text-left text-charcoal/60 border-b">
          <tr>
            <th className="p-3">#</th>
            <th className="p-3">Date / Time</th>
            <th className="p-3">Party</th>
            <th className="p-3">Name</th>
            <th className="p-3">Phone</th>
            <th className="p-3">Requests</th>
            <th className="p-3">Status</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {reservations.map(r => (
            <tr key={r.id} className="border-b last:border-0">
              <td className="p-3">{r.id}</td>
              <td className="p-3">{r.date} · {r.time_slot}</td>
              <td className="p-3">{r.party_size}</td>
              <td className="p-3">{r.customer_name}</td>
              <td className="p-3">{r.phone}</td>
              <td className="p-3 max-w-xs text-xs text-charcoal/70">{r.special_requests || "—"}</td>
              <td className="p-3">
                <span className={
                  r.status === "confirmed" ? "text-forest font-medium" :
                  r.status === "cancelled" ? "text-terracotta" :
                  r.status === "seated" ? "text-charcoal/60" : "text-charcoal/60"
                }>{r.status}</span>
              </td>
              <td className="p-3">
                <div className="flex gap-2 flex-wrap">
                  {r.status === "pending" && (
                    <>
                      <button disabled={busy === r.id} onClick={() => setStatus(r.id, "confirmed")}
                        className="rounded-full bg-forest text-cream px-3 py-1 text-xs disabled:opacity-50">Confirm</button>
                      <button disabled={busy === r.id} onClick={() => setStatus(r.id, "cancelled")}
                        className="rounded-full bg-terracotta text-cream px-3 py-1 text-xs disabled:opacity-50">Cancel</button>
                    </>
                  )}
                  {r.status === "confirmed" && (
                    <>
                      <button disabled={busy === r.id} onClick={() => setStatus(r.id, "seated")}
                        className="rounded-full bg-forest text-cream px-3 py-1 text-xs disabled:opacity-50">Seated</button>
                      <button disabled={busy === r.id} onClick={() => setStatus(r.id, "cancelled")}
                        className="rounded-full bg-terracotta text-cream px-3 py-1 text-xs disabled:opacity-50">Cancel</button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {reservations.length === 0 && (
            <tr><td colSpan={8} className="p-6 text-center text-charcoal/60">No reservations yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}