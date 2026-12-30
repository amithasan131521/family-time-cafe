"use client";
import Link from "next/link";
import { useCart } from "../lib/cart/store";

export function Navbar() {
  const count = useCart((s) => s.lines.reduce((sum, l) => sum + l.quantity, 0));

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-bamboo/30">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-display text-xl font-bold text-forest">Family Time Cafe</Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/menu" className="hover:text-terracotta">Menu</Link>
          <Link href="/reserve" className="hover:text-terracotta">Reserve</Link>
          <Link href="/contact" className="hover:text-terracotta">Contact</Link>
          <Link href="/checkout" className="hover:text-terracotta">
            Cart {count > 0 && (
              <span className="ml-1 inline-flex items-center justify-center rounded-full bg-terracotta text-cream text-xs font-bold px-2 py-0.5">
                {count}
              </span>
            )}
          </Link>
          <Link href="/login" className="rounded-full bg-forest text-cream px-4 py-1.5">Staff</Link>
        </nav>
      </div>
    </header>
  );
}