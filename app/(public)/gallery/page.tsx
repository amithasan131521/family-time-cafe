import { createServerSupabase } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const supabase = await createServerSupabase();
  const { data: gallery } = await supabase.from("gallery").select("*").order("sort_order");

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-2">Gallery</h1>
      <p className="text-charcoal/60 mb-8">A glimpse into Family Time Cafe.</p>
      {(!gallery || gallery.length === 0) ? (
        <p className="text-charcoal/60">No gallery images yet.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {gallery.map((g: any) => (
            <div key={g.id} className="rounded-2xl overflow-hidden bg-softwhite shadow-sm">
              <div className="aspect-square bg-bamboo/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.url} alt={g.alt || ""} className="w-full h-full object-cover" />
              </div>
              {g.caption && (
                <div className="p-3 text-sm text-charcoal/70">{g.caption}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}