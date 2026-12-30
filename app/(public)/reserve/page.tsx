"use client";
import { useState } from "react";

export default function ReservePage() {
  const [form, setForm] = useState({
    date: "", time_slot: "19:00", party_size: 2,
    customer_name: "", phone: "", special_requests: "",
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, party_size: Number(form.party_size) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "failed");
      setMsg("Reservation request received — staff will confirm.");
      setForm({ date: "", time_slot: "19:00", party_size: 2, customer_name: "", phone: "", special_requests: "" });
    } catch (e: any) { setErr(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-6">Book a Table</h1>
      <form onSubmit={submit} className="space-y-4 bg-softwhite rounded-2xl p-6 shadow-sm">
        <div>
          <label className="block text-sm font-medium mb-1">Date *</label>
          <input type="date" required value={form.date}
            onChange={e => setForm({ ...form, date: e.target.value })}
            className="w-full border rounded-lg px-4 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Time *</label>
          <select value={form.time_slot}
            onChange={e => setForm({ ...form, time_slot: e.target.value })}
            className="w-full border rounded-lg px-4 py-2">
            {["12:00","13:00","14:00","17:00","18:00","19:00","20:00","21:00"].map(t => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Guests *</label>
          <input type="number" min={1} max={30} required value={form.party_size}
            onChange={e => setForm({ ...form, party_size: Number(e.target.value) })}
            className="w-full border rounded-lg px-4 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Your name *</label>
          <input required value={form.customer_name}
            onChange={e => setForm({ ...form, customer_name: e.target.value })}
            className="w-full border rounded-lg px-4 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone *</label>
          <input required value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
            placeholder="01XXXXXXXXX"
            className="w-full border rounded-lg px-4 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Special requests</label>
          <textarea value={form.special_requests}
            onChange={e => setForm({ ...form, special_requests: e.target.value })}
            rows={2} className="w-full border rounded-lg px-4 py-2" />
        </div>
        {err && <p className="text-terracotta text-sm">{err}</p>}
        {msg && <p className="text-forest text-sm">{msg}</p>}
        <button disabled={loading} className="w-full rounded-full bg-forest text-cream py-3 disabled:opacity-50">
          {loading ? "Sending…" : "Request Reservation"}
        </button>
      </form>
    </div>
  );
}