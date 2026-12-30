import { createServerSupabase } from "../../../../lib/supabase/server";
import { notFound } from "next/navigation";
import { AddToCart } from "../../../../components/menu/AddToCart";

export const dynamic = "force-dynamic";

export default async function FoodDetailsPage({ params }: { params: { slug: string } }) {
  const supabase = await createServerSupabase();
  const { data: item } = await supabase
    .from("menu_items")
    .select("*")
    .eq("slug", params.slug)
    .eq("is_hidden", false)
    .maybeSingle();

  if (!item) notFound();

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="aspect-square bg-bamboo/20 rounded-2xl overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.image_url || ""} alt={item.name} className="w-full h-full object-cover" />
        </div>
        <div>
          <h1 className="font-display text-4xl mb-2">{item.name}</h1>
          <p className="text-terracotta text-2xl font-medium mb-4">৳ {Number(item.price_bdt).toFixed(0)}</p>
          <p className="text-charcoal/70 mb-4">{item.description}</p>
          <ul className="text-sm space-y-1 text-charcoal/70 mb-4">
            {item.portion_size && <li><strong>Portion:</strong> {item.portion_size}</li>}
            {item.spicy_level > 0 && <li><strong>Spicy:</strong> 🌶 {item.spicy_level}/5</li>}
            {item.prep_minutes && <li><strong>Prep time:</strong> {item.prep_minutes} minutes</li>}
            {item.ingredients && <li><strong>Ingredients:</strong> {item.ingredients}</li>}
            {item.allergens?.length > 0 && <li><strong>Allergens:</strong> {item.allergens.join(", ")}</li>}
            {item.dietary_tags?.length > 0 && <li><strong>Dietary:</strong> {item.dietary_tags.join(", ")}</li>}
          </ul>
          <AddToCart
            menuItemId={item.id}
            name={item.name}
            price={Number(item.price_bdt)}
            available={item.is_available}
          />
          <div className="mt-4">
            <a href="/menu" className="text-sm text-charcoal/60 underline">← Back to Menu</a>
          </div>
        </div>
      </div>
    </div>
  );
}