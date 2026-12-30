"use client";
import { useMemo, useState } from "react";
import { useCart } from "../../lib/cart/store";

type Cat = { id: number; name: string; slug: string };
type Item = {
  id: number; category_id: number; name: string; slug: string;
  description: string | null; price_bdt: number;
  is_available: boolean; spicy_level: number; image_url: string | null;
  portion_size: string | null;
};

export function MenuBrowser({ categories, items }: { categories: Cat[]; items: Item[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<number | "all">("all");
  const [sort, setSort] = useState<"name" | "price_asc" | "price_desc">("name");
  const add = useCart((s) => s.add);

  const filtered = useMemo(() => {
    let out = items.filter((i) =>
      (cat === "all" || i.category_id === cat) &&
      (q === "" || i.name.toLowerCase().includes(q.toLowerCase()))
    );
    out.sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) :
      sort === "price_asc" ? a.price_bdt - b.price_bdt : b.price_bdt - a.price_bdt
    );
    return out;
  }, [items, q, cat, sort]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="font-display text-5xl mb-2">Our Menu</h1>
      <p className="text-charcoal/60 mb-8">Interactive menu — search, filter, and order.</p>

      <div className="flex flex-wrap gap-3 mb-8">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search food…"
          className="border rounded-full px-4 py-2 flex-1 min-w-[200px]" />
        <select value={sort} onChange={(e) => setSort(e.target.value as any)}
          className="border rounded-full px-4 py-2">
          <option value="name">Sort: Name</option>
          <option value="price_asc">Price ↑</option>
          <option value="price_desc">Price ↓</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <button onClick={() => setCat("all")}
          className={"px-4 py-1.5 rounded-full border text-sm " + (cat === "all" ? "bg-forest text-cream border-forest" : "")}>All</button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)}
            className={"px-4 py-1.5 rounded-full border text-sm " + (cat === c.id ? "bg-forest text-cream border-forest" : "")}>{c.name}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((i) => (
          <div key={i.id} className="rounded-2xl bg-softwhite overflow-hidden shadow-sm flex flex-col">
            <a href={`/menu/${i.slug}`} className="block aspect-[4/3] bg-bamboo/20 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.image_url || ""} alt={i.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
            </a>
            <div className="p-5 flex flex-col flex-1">
              <div className="flex items-start justify-between gap-2">
                <a href={`/menu/${i.slug}`} className="font-display text-lg hover:text-terracotta transition">{i.name}</a>
                <span className="text-terracotta font-medium whitespace-nowrap">৳ {Number(i.price_bdt).toFixed(0)}</span>
              </div>
              <p className="text-charcoal/60 text-sm mt-1 line-clamp-2">{i.description}</p>
              {i.spicy_level > 0 && <p className="text-xs mt-2 text-terracotta">🌶 Spicy level {i.spicy_level}</p>}
              {i.portion_size && <p className="text-xs text-charcoal/50 mt-1">Portion: {i.portion_size}</p>}
              <button disabled={!i.is_available}
                onClick={() => add({ menu_item_id: i.id, variant_id: null, quantity: 1, name: i.name, unit_price_bdt: i.price_bdt })}
                className={"mt-auto pt-4 w-full rounded-full py-2 text-sm font-medium transition " + (i.is_available ? "bg-forest text-cream hover:bg-charcoal" : "bg-charcoal/10 text-charcoal/40 cursor-not-allowed")}>
                {i.is_available ? "Add to Order" : "Unavailable"}
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="col-span-full text-charcoal/60">No items match your search.</p>}
      </div>
    </div>
  );
}