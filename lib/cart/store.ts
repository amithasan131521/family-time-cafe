"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  menu_item_id: number;
  variant_id: number | null;
  quantity: number;
  name: string;
  unit_price_bdt: number;
};

type State = {
  lines: CartLine[];
  add: (line: CartLine) => void;
  inc: (id: number, vid: number | null) => void;
  dec: (id: number, vid: number | null) => void;
  remove: (id: number, vid: number | null) => void;
  clear: () => void;
};

const key = (m: number, v: number | null) => `${m}:${v ?? "none"}`;

export const useCart = create<State>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) => set((s) => {
        const i = s.lines.findIndex(l => key(l.menu_item_id, l.variant_id) === key(line.menu_item_id, line.variant_id));
        if (i >= 0) {
          const copy = [...s.lines];
          copy[i] = { ...copy[i], quantity: copy[i].quantity + line.quantity };
          return { lines: copy };
        }
        return { lines: [...s.lines, line] };
      }),
      inc: (m, v) => set((s) => ({ lines: s.lines.map(l => key(l.menu_item_id, l.variant_id) === key(m, v) ? { ...l, quantity: l.quantity + 1 } : l) })),
      dec: (m, v) => set((s) => ({ lines: s.lines.flatMap(l => {
        if (key(l.menu_item_id, l.variant_id) !== key(m, v)) return [l];
        return l.quantity > 1 ? [{ ...l, quantity: l.quantity - 1 }] : [];
      }) })),
      remove: (m, v) => set((s) => ({ lines: s.lines.filter(l => key(l.menu_item_id, l.variant_id) !== key(m, v)) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "ftc-cart" }
  )
);