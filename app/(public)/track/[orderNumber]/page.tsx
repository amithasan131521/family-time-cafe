import { createServerSupabase } from "../../../../lib/supabase/server";
import { notFound } from "next/navigation";
import { PaymentPanel } from "../../../../components/order/PaymentPanel";

export const dynamic = "force-dynamic";

export default async function TrackPage({ params }: { params: { orderNumber: string } }) {
  const supabase = await createServerSupabase();
  const [{ data: order }, { data: settings }] = await Promise.all([
    supabase.from("orders")
      .select("*, order_items(*, menu_items(name)), payments(*)")
      .eq("order_number", params.orderNumber)
      .maybeSingle(),
    supabase.from("restaurant_settings").select("key,value"),
  ]);

  if (!order) notFound();

  const map: Record<string, any> = {};
  (settings ?? []).forEach((r: any) => { map[r.key] = r.value; });

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <p className="text-sm text-charcoal/60">Order</p>
      <h1 className="font-display text-4xl mb-2">{order.order_number}</h1>
      <p className="mb-8">Status: <span className="font-medium capitalize">{order.status.replace(/_/g, " ")}</span></p>

      <div className="bg-softwhite rounded-xl p-6 mb-6">
        {order.order_items.map((li: any) => (
          <div key={li.id} className="flex justify-between py-1">
            <span>{li.menu_items.name} × {li.quantity}</span>
            <span>৳ {li.line_total_bdt}</span>
          </div>
        ))}
        <div className="border-t mt-4 pt-3 flex justify-between font-medium">
          <span>Total</span><span>৳ {order.total_bdt}</span>
        </div>
      </div>

      {order.status === "awaiting_payment" && (
        <PaymentPanel
          orderId={order.id}
          amount={Number(order.total_bdt)}
          bkashNumber={map.bkash_number || ""}
          nagadNumber={map.nagad_number || ""}
          bankAccount={map.bank_account || ""}
        />
      )}

      {["confirmed", "payment_verified", "preparing", "ready", "served", "completed"].includes(order.status) && (
        <div className="bg-forest text-cream rounded-xl p-6">
          Payment verified — your order is confirmed and in the kitchen queue.
        </div>
      )}
    </div>
  );
}