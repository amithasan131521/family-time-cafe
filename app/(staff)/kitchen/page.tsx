"use client";
import { useEffect, useState } from "react";
import { createClient } from "../../../lib/supabase/client";

type Order = {
  id: number; order_number: string; status: string; created_at: string;
  special_instructions: string | null;
  order_items: { id: number; quantity: number; notes: string | null; menu_items: { name: string } }[];
};

const STATUSES = ["confirmed", "preparing", "ready"] as const;

export default function KitchenPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[]>([]);

  async function load() {
    const { data } = await supabase
      .from("orders")
      .select("id,order_number,status,created_at,special_instructions,order_items(id,quantity,notes,menu_items(name))")
      .in("status", [...STATUSES])
      .order("created_at", { ascending: true });
    setOrders((data as any) ?? []);
  }

  useEffect(() => {
    load();
    const ch = supabase
      .channel("kitchen-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  async function advance(id: number, status: string) {
    const res = await fetch(`/api/orders/${id}/status`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const d = await res.json();
      alert(d.error || "failed");
    }
    load();
  }

  return (
    <div className="p-6">
      <h1 className="font-display text-3xl mb-6">Kitchen Display</h1>
      <div className="grid md:grid-cols-3 gap-4">
        {STATUSES.map(s => (
          <div key={s} className="bg-cream rounded-2xl p-4 min-h-[200px]">
            <h2 className="font-display text-xl capitalize mb-3">{s}</h2>
            <div className="space-y-3">
              {orders.filter(o => o.status === s).map(o => (
                <div key={o.id} className="bg-softwhite rounded-xl p-3">
                  <p className="font-medium">{o.order_number}</p>
                  <ul className="text-sm mt-1 space-y-0.5">
                    {o.order_items.map(li => (
                      <li key={li.id}>
                        {li.menu_items.name} × {li.quantity}
                        {li.notes ? ` — ${li.notes}` : ""}
                      </li>
                    ))}
                  </ul>
                  {o.special_instructions && (
                    <p className="text-xs text-terracotta mt-1">Note: {o.special_instructions}</p>
                  )}
                  <p className="text-xs text-charcoal/50 mt-1">
                    {new Date(o.created_at).toLocaleTimeString()}
                  </p>
                  <div className="mt-2 flex gap-2">
                    {s === "confirmed" && (
                      <button onClick={() => advance(o.id, "preparing")}
                        className="text-xs rounded-full bg-forest text-cream px-3 py-1">Start Preparing</button>
                    )}
                    {s === "preparing" && (
                      <button onClick={() => advance(o.id, "ready")}
                        className="text-xs rounded-full bg-terracotta text-cream px-3 py-1">Mark Ready</button>
                    )}
                    {s === "ready" && (
                      <button onClick={() => advance(o.id, "served")}
                        className="text-xs rounded-full bg-bamboo text-charcoal px-3 py-1">Mark Served</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}