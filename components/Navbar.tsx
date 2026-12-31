"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "../lib/cart/store";

export function Navbar() {
  const count = useCart((s) => s.lines.reduce((sum, l) => sum + l.quantity, 0));
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-bamboo/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-display text-lg sm:text-xl font-bold text-forest">Family Time Cafe</Link>
        
        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/menu" className="hover:text-terracotta">Menu</Link>
          <Link href="/reserve" className="hover:text-terracotta">Reserve</Link>
          <Link href="/contact" className="hover:text-terracotta">Contact</Link>
          <Link href="/checkout" className="hover:text-terracotta">
            Cart {count > 0 && (
              <span className="ml-1 inline-flex items-center justify-center rounded-full bg-terracotta text-cream text-xs font-bold px-2 py-0.5">{count}</span>
            )}
          </Link>
          <Link href="/login" className="rounded-full bg-forest text-cream px-4 py-1.5">Staff</Link>
        </nav>

        {/* Mobile hamburger + cart badge */}
        <div className="flex items-center gap-2 md:hidden">
          <Link href="/checkout" className="relative">
            <span className="text-sm font-medium">Cart</span>
            {count > 0 && (
              <span className="absolute -top-2 -right-3 inline-flex items-center justify-center rounded-full bg-terracotta text-cream text-xs font-bold w-5 h-5">{count}</span>
            )}
          </Link>
          <button
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            className="text-2xl font-bold text-forest w-10 h-10 flex items-center justify-center"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="md:hidden border-t border-bamboo/30 bg-cream px-6 py-4 space-y-3 text-sm">
          <Link href="/menu" onClick={() => setOpen(false)} className="block py-1">Menu</Link>
          <Link href="/reserve" onClick={() => setOpen(false)} className="block py-1">Reserve</Link>
          <Link href="/contact" onClick={() => setOpen(false)} className="block py-1">Contact</Link>
          <Link href="/gallery" onClick={() => setOpen(false)} className="block py-1">Gallery</Link>
          <Link href="/checkout" onClick={() => setOpen(false)} className="block py-1">Cart {count > 0 && `(${count})`}</Link>
          <Link href="/login" onClick={() => setOpen(false)} className="inline-block rounded-full bg-forest text-cream px-4 py-1.5 mt-2">Staff</Link>
        </nav>
      )}
    </header>
  );
}