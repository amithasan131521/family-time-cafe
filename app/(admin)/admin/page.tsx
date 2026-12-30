import { createServerSupabase } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createServerSupabase();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [{ count: totalOrders }, { data: todayOrders }, { count: pendingPayments }] = await Promise.all([
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("total_bdt").gte("created_at", today.toISOString()),
    supabase.from("payments").select("*", { count: "exact", head: true }).eq("status", "pending"),
  ]);

  const todaySales = (todayOrders ?? []).reduce((s, o: any) => s + Number(o.total_bdt), 0);

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Stat label="Today's Sales" value={`৳ ${todaySales.toFixed(0)}`} />
        <Stat label="Total Orders" value={String(totalOrders ?? 0)} />
        <Stat label="Pending Payments" value={String(pendingPayments ?? 0)} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-softwhite rounded-2xl p-6">
      <p className="text-sm text-charcoal/60">{label}</p>
      <p className="font-display text-3xl mt-1">{value}</p>
    </div>
  );
}