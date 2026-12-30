import { createServerSupabase } from "../../../../lib/supabase/server";
import { StaffPOS } from "../../../../components/staff/StaffPOS";

export const dynamic = "force-dynamic";

export default async function StaffPOSPage() {
  const supabase = await createServerSupabase();
  const [{ data: cats }, { data: items }] = await Promise.all([
    supabase.from("menu_categories").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("menu_items").select("*").eq("is_hidden", false).order("name"),
  ]);
  return <StaffPOS categories={cats ?? []} items={items ?? []} />;
}