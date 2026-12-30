import { createServerSupabase } from "../../../../lib/supabase/server";
import { OrderStatusButtons } from "../../../../components/admin/OrderStatusButtons";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const supabase = await createServerSupabase();
  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(*, menu_items(name))")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Orders</h1>
      <div className="space-y-3">
        {(orders ?? []).map((o: any) => (
          <div key={o.id} className="bg-softwhite rounded-2xl p-5">
            <div className="flex justify-between items-start flex-wrap gap-2">
              <div>
                <p className="font-display text-xl">{o.order_number}</p>
                <p className="text-xs text-charcoal/60">
                  {new Date(o.created_at).toLocaleString()} · ৳ {o.total_bdt}
                </p>
              </div>
              <span className="text-sm font-medium capitalize">{o.status.replace(/_/g, " ")}</span>
            </div>
            <div className="text-sm text-charcoal/70 mt-2">
              {o.order_items?.map((li: any) => `${li.menu_items.name} × ${li.quantity}`).join(" · ")}
            </div>
            {o.special_instructions && (
              <p className="text-xs text-terracotta mt-2">Note: {o.special_instructions}</p>
            )}
            <div className="mt-3 flex gap-2 flex-wrap">
              <OrderStatusButtons orderId={o.id} current={o.status} />
            </div>
          </div>
        ))}
        {(orders ?? []).length === 0 && (
          <p className="text-charcoal/60">No orders yet.</p>
        )}
      </div>
    </div>
  );
}