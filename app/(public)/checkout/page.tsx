"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../../../lib/cart/store";

export default function CheckoutPage() {
  const { lines, inc, dec, remove, clear } = useCart();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const subtotal = lines.reduce((s, l) => s + l.unit_price_bdt * l.quantity, 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!lines.length) return setErr("Cart is empty");
    if (!phone) return setErr("Phone required");
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map(l => ({ menu_item_id: l.menu_item_id, variant_id: l.variant_id, quantity: l.quantity })),
          customer_name: name || undefined,
          customer_phone: phone,
          special_instructions: notes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Order failed");
      clear();
      router.push(`/track/${data.order.order_number}`);
    } catch (e: any) { setErr(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-8">Checkout</h1>
      {lines.length === 0 ? (
        <p className="text-charcoal/60">Cart empty. <a href="/menu" className="underline">Browse menu</a>.</p>
      ) : (
        <form onSubmit={submit}>
          <div className="space-y-3 mb-8">
            {lines.map(l => (
              <div key={`${l.menu_item_id}:${l.variant_id}`}
                className="flex items-center justify-between bg-softwhite rounded-xl p-4">
                <div>
                  <p className="font-medium">{l.name}</p>
                  <p className="text-sm text-charcoal/60">৳ {l.unit_price_bdt} × {l.quantity}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => dec(l.menu_item_id, l.variant_id)}
                    className="w-8 h-8 rounded-full border">−</button>
                  <span className="w-8 text-center">{l.quantity}</span>
                  <button type="button" onClick={() => inc(l.menu_item_id, l.variant_id)}
                    className="w-8 h-8 rounded-full border">+</button>
                  <button type="button" onClick={() => remove(l.menu_item_id, l.variant_id)}
                    className="ml-2 text-terracotta text-sm">Remove</button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-softwhite rounded-xl p-6 space-y-4 mb-6">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name"
              className="w-full border rounded-lg px-4 py-2" />
            <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone (01XXXXXXXXX)"
              className="w-full border rounded-lg px-4 py-2" />
            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Special instructions (optional)"
              rows={2} className="w-full border rounded-lg px-4 py-2" />
          </div>

          <div className="bg-cream rounded-xl p-6 mb-6 flex justify-between text-lg font-medium">
            <span>Subtotal</span><span>৳ {subtotal.toFixed(0)}</span>
          </div>

          {err && <p className="text-terracotta mb-4 text-sm">{err}</p>}
          <button disabled={loading}
            className="w-full rounded-full bg-forest text-cream py-3 font-medium hover:bg-charcoal transition disabled:opacity-50">
            {loading ? "Creating order…" : "Submit Order & Proceed to Payment"}
          </button>
        </form>
      )}
    </div>
  );
}