import { Navbar } from "../../components/Navbar";
import { createServerSupabase } from "../../lib/supabase/server";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabase();
  const { data: settings } = await supabase.from("restaurant_settings").select("key,value");
  const map: Record<string, any> = {};
  (settings ?? []).forEach((r: any) => { map[r.key] = r.value; });
  const phone = map.phone || "+8800000000000";
  const wa = map.whatsapp || phone;

  return (
    <>
      <Navbar />
      <main className="min-h-[70vh]">{children}</main>
      <footer className="bg-charcoal text-cream/80 mt-20">
        <div className="max-w-6xl mx-auto px-6 py-10 text-sm space-y-1">
          <p>{map.address || "Address not set"}</p>
          <p>Phone: {phone}</p>
          <p className="pt-2">© {new Date().getFullYear()} Family Time Cafe</p>
        </div>
      </footer>
    </>
  );
}