import Link from "next/link";
import { createServerSupabase } from "../../lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createServerSupabase();
  const { data: featured } = await supabase
    .from("menu_items")
    .select("id,name,slug,price_bdt,image_url,description")
    .eq("is_hidden", false).eq("is_available", true).limit(6);

  return (
    <>
      <section className="relative min-h-[75vh] flex items-center bg-forest text-cream overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1600')] bg-cover bg-center opacity-30" />
        <div className="relative max-w-6xl mx-auto px-6 py-24 w-full">
          <p className="uppercase tracking-[0.25em] text-bamboo text-sm mb-4">Family Time Cafe</p>
          <h1 className="font-display text-5xl md:text-7xl leading-tight max-w-3xl">Rural Bengali warmth, modern taste.</h1>
          <p className="mt-6 max-w-xl text-cream/80">A warm, bamboo-inspired cafe where every meal feels like home.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/menu" className="rounded-full bg-bamboo text-charcoal px-6 py-3 font-medium hover:bg-cream transition">Explore Menu</Link>
            <Link href="/reserve" className="rounded-full border border-cream/40 px-6 py-3 hover:bg-cream/10 transition">Book a Table</Link>
            <Link href="/checkout" className="rounded-full border border-cream/40 px-6 py-3 hover:bg-cream/10 transition">Order Now</Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="font-display text-4xl mb-2">Featured Dishes</h2>
        <p className="text-charcoal/60 mb-10">Replace sample items from Staff → Menu.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(featured ?? []).map((item: any) => (
            <div key={item.id} className="rounded-2xl overflow-hidden bg-softwhite shadow-sm">
              <div className="aspect-[4/3] bg-bamboo/20 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-5">
                <h3 className="font-display text-xl">{item.name}</h3>
                <p className="text-charcoal/60 text-sm mt-1 line-clamp-2">{item.description}</p>
                <p className="mt-3 font-medium text-terracotta">৳ {Number(item.price_bdt).toFixed(0)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}