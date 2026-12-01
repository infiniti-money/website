"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "./catalog";
import { addCartItem, setCartQuantity } from "./cart-state.mjs";
type Item = { product: Product; quantity: number };
export const useCart = create<{
  items: Item[];
  favorites: string[];
  add: (p: Product) => boolean;
  quantity: (id: string, n: number) => void;
  clear: () => void;
  favorite: (id: string) => void;
}>()(
  persist(
    (set, get) => ({
      items: [],
      favorites: [],
      add: (p) => {
        const result = addCartItem(get().items, p);
        set({ items: result.items });
        return result.added;
      },
      quantity: (id, n) =>
        set((s) => ({ items: setCartQuantity(s.items, id, n) })),
      clear: () => set({ items: [] }),
      favorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((f) => f !== id)
            : [...s.favorites, id],
        })),
    }),
    { name: "infiniti-seller-cart-v1" },
  ),
);
