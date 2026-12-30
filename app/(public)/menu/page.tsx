import { createServerSupabase } from "../../../lib/supabase/server";
import { MenuBrowser } from "../../../components/menu/MenuBrowser";

export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const supabase = await createServerSupabase();
  const [{ data: cats, error: ce }, { data: items, error: ie }] = await Promise.all([
    supabase.from("menu_categories").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("menu_items").select("*").eq("is_hidden", false).order("name"),
  ]);
  
  return <MenuBrowser categories={cats ?? []} items={items ?? []} />;
}