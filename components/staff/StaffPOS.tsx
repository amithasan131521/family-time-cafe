"use client";
import { useMemo, useState } from "react";

type Cat = { id: number; name: string };
type Item = { id: number; category_id: number; name: string; price_bdt: number };
type Line = { menu_item_id: number; name: string; unit_price_bdt: number; quantity: number };

export function StaffPOS({ categories, items }: { categories: Cat[]; items: Item[] }) {
  const [cat, setCat] = useState<number | "all">("all");
  const [lines, setLines] = useState<Line[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<{ order_number: string; total: number; items: Line[]; customer: string; phone: string } | null>(null);

  const visible = useMemo(
    () => items.filter(i => cat === "all" || i.category_id === cat),
    [items, cat]
  );

  function add(i: Item) {
    setLines(s => {
      const idx = s.findIndex(l => l.menu_item_id === i.id);
      if (idx >= 0) {
        const copy = [...s];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [...s, { menu_item_id: i.id, name: i.name, unit_price_bdt: i.price_bdt, quantity: 1 }];
    });
  }
  function changeQty(id: number, d: number) {
    setLines(s => s.flatMap(l => l.menu_item_id === id ? (l.quantity + d > 0 ? [{ ...l, quantity: l.quantity + d }] : []) : [l]));
  }
  function remove(id: number) {
    setLines(s => s.filter(l => l.menu_item_id !== id));
  }
  const subtotal = lines.reduce((s, l) => s + l.unit_price_bdt * l.quantity, 0);

  async function saveOrder() {
    if (!lines.length) return setMsg("No items selected");
    if (!phone) return setMsg("Phone required");
    setSaving(true); setMsg(null);
    const snapshot = { items: [...lines], customer: name || "Guest", phone };
    try {
      const res = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map(l => ({ menu_item_id: l.menu_item_id, variant_id: null, quantity: l.quantity })),
          customer_name: name || undefined,
          customer_phone: phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "failed");
      setLastOrder({
        order_number: data.order.order_number,
        total: Number(data.order.total_bdt),
        items: snapshot.items,
        customer: snapshot.customer,
        phone: snapshot.phone,
      });
      setMsg(`Order ${data.order.order_number} created — proceed to payment`);
      setLines([]); setName(""); setPhone("");
    } catch (e: any) { setMsg(e.message); }
    finally { setSaving(false); }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <h1 className="font-display text-3xl mb-4">Staff Order Entry (POS)</h1>
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={() => setCat("all")}
            className={`px-3 py-1 rounded-full border text-sm ${cat === "all" ? "bg-forest text-cream" : ""}`}>All</button>
          {categories.map(c => (
            <button key={c.id} onClick={() => setCat(c.id)}
              className={`px-3 py-1 rounded-full border text-sm ${cat === c.id ? "bg-forest text-cream" : ""}`}>{c.name}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {visible.map(i => (
            <button key={i.id} onClick={() => add(i)}
              className="bg-softwhite rounded-xl p-3 text-left hover:shadow-md transition">
              <p className="font-medium text-sm">{i.name}</p>
              <p className="text-terracotta text-sm">৳ {i.price_bdt}</p>
            </button>
          ))}
        </div>
      </div>

      <aside className="bg-softwhite rounded-2xl p-5 h-fit sticky top-6">
        <h2 className="font-display text-xl mb-3">Order Summary</h2>
        {lines.length === 0 ? <p className="text-charcoal/60 text-sm">No items selected yet.</p> : (
          <div className="space-y-2 mb-4">
            {lines.map(l => (
              <div key={l.menu_item_id} className="flex items-center justify-between text-sm">
                <span className="flex-1">{l.name}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => changeQty(l.menu_item_id, -1)} className="w-6 h-6 rounded border">−</button>
                  <span className="w-6 text-center">{l.quantity}</span>
                  <button onClick={() => changeQty(l.menu_item_id, 1)} className="w-6 h-6 rounded border">+</button>
                  <button onClick={() => remove(l.menu_item_id)} className="ml-1 text-terracotta">✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="border-t pt-3 space-y-2">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Customer name"
            className="w-full border rounded-lg px-3 py-1.5 text-sm" />
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone (01XXXXXXXXX)"
            className="w-full border rounded-lg px-3 py-1.5 text-sm" />
          <div className="flex justify-between font-medium pt-2">
            <span>Subtotal</span><span>৳ {subtotal.toFixed(0)}</span>
          </div>
          {msg && <p className="text-xs text-forest">{msg}</p>}
          <button onClick={saveOrder} disabled={saving}
            className="w-full rounded-full bg-forest text-cream py-2 mt-2 disabled:opacity-50">
            {saving ? "Saving…" : "Save Order"}
          </button>
        </div>
      </aside>

      {lastOrder && (
        <div className="lg:col-span-3 mt-6 bg-softwhite rounded-2xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-display text-2xl">Receipt</h2>
            <div className="flex gap-2">
              <button onClick={() => window.print()} className="rounded-full bg-forest text-cream px-4 py-2 text-sm">Print</button>
              <button onClick={() => setLastOrder(null)} className="rounded-full border px-4 py-2 text-sm">Close</button>
            </div>
          </div>
          <div id="print-receipt" className="font-mono text-sm max-w-sm mx-auto bg-white p-6 border rounded">
            <div className="text-center mb-3">
              <p className="font-bold text-base">Family Time Cafe</p>
              <p className="text-xs">Thank you for dining with us!</p>
            </div>
            <div className="border-t border-dashed my-2"></div>
            <p><strong>Order:</strong> {lastOrder.order_number}</p>
            <p><strong>Customer:</strong> {lastOrder.customer}</p>
            <p><strong>Phone:</strong> {lastOrder.phone}</p>
            <p><strong>Date:</strong> {new Date().toLocaleString()}</p>
            <div className="border-t border-dashed my-2"></div>
            {lastOrder.items.map((l, i) => (
              <div key={i} className="flex justify-between text-xs py-0.5">
                <span>{l.name} × {l.quantity}</span>
                <span>৳ {l.unit_price_bdt * l.quantity}</span>
              </div>
            ))}
            <div className="border-t border-dashed my-2"></div>
            <div className="flex justify-between font-bold text-base">
              <span>TOTAL</span><span>৳ {lastOrder.total}</span>
            </div>
            <div className="border-t border-dashed my-2"></div>
            <p className="text-center text-xs">*** Please pay at counter ***</p>
          </div>
          <style jsx global>{`
            @media print {
              body * { visibility: hidden; }
              #print-receipt, #print-receipt * { visibility: visible; }
              #print-receipt { position: absolute; left: 0; top: 0; width: 80mm; border: none; }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}