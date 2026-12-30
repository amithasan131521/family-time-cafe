import { createServerSupabase } from "../../../../lib/supabase/server";
import { ReservationsTable } from "../../../../components/admin/ReservationsTable";

export const dynamic = "force-dynamic";

export default async function ReservationsPage() {
  const supabase = await createServerSupabase();
  const { data: reservations } = await supabase
    .from("reservations")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Reservations</h1>
      <ReservationsTable reservations={reservations ?? []} />
    </div>
  );
}