import { createServerSupabase } from "../../../../lib/supabase/server";
import { PaymentsTable } from "../../../../components/admin/PaymentsTable";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const supabase = await createServerSupabase();
  const { data: payments } = await supabase
    .from("payments")
    .select("*, orders(order_number, total_bdt), payment_transactions(*)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Payments</h1>
      <PaymentsTable payments={payments ?? []} />
    </div>
  );
}