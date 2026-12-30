"use client";
import { useState } from "react";
import { useCart } from "../../lib/cart/store";

export function AddToCart({
  menuItemId, name, price, available
}: {
  menuItemId: number; name: string; price: number; available: boolean;
}) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <button
        disabled={!available}
        onClick={() => {
          add({ menu_item_id: menuItemId, variant_id: null, quantity: 1, name, unit_price_bdt: price });
          setAdded(true);
          setTimeout(() => setAdded(false), 1500);
        }}
        className={`rounded-full px-6 py-3 font-medium ${
          available ? "bg-forest text-cream hover:bg-charcoal" : "bg-charcoal/10 text-charcoal/40 cursor-not-allowed"
        }`}>
        {available ? (added ? "Added ✓" : "Add to Order") : "Unavailable"}
      </button>
      <a href="/checkout" className="rounded-full border px-6 py-3 hover:bg-charcoal/5 transition">
        Go to Cart
      </a>
    </div>
  );
}