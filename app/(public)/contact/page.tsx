import { createServerSupabase } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const supabase = await createServerSupabase();
  const { data: settings } = await supabase.from("restaurant_settings").select("key,value");
  const map: Record<string, any> = {};
  (settings ?? []).forEach((r: any) => { map[r.key] = r.value; });

  const phone = map.phone || "+8801700000000";
  const wa = map.whatsapp || phone;
  const address = map.address || "Address not set";
  const hours = map.hours || {};

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-8">Contact & Location</h1>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-softwhite rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-2xl">Get in Touch</h2>
          <p><strong>Phone:</strong> {phone}</p>
          <p><strong>Address:</strong> {address}</p>
          {hours.open && <p><strong>Hours:</strong> {hours.open} – {hours.close}</p>}
          <div className="flex gap-2 pt-3 flex-wrap">
            <a href={`tel:${phone}`} className="rounded-full bg-forest text-cream px-4 py-2 text-sm">Call Now</a>
            <a href={`https://wa.me/${String(wa).replace(/\D/g, "")}`}
              target="_blank" rel="noreferrer"
              className="rounded-full bg-forest text-cream px-4 py-2 text-sm">WhatsApp</a>
          </div>
        </div>
        <div className="bg-softwhite rounded-2xl p-6">
          <h2 className="font-display text-2xl mb-3">Find Us</h2>
          <p className="text-charcoal/70 text-sm">
            {address}. Contact us for directions or use the map below once configured.
          </p>
        </div>
      </div>
    </div>
  );
}