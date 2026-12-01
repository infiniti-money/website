/** @typedef {import("./catalog").Product} Product */
import { availableStock } from "./cart-state.mjs";

/** @param {string} text */
export function normalizeSearch(text) {
  return text.toLocaleLowerCase("vi").normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").trim();
}

/** @param {Product[]} products @param {{search: string, category: string, sort: string, favoritesOnly: boolean, favorites: string[], stockOnly: boolean}} filters */
export function filterCatalog(products, filters) {
  const words = normalizeSearch(filters.search).split(/\s+/).filter(Boolean);
  const favorites = new Set(filters.favorites);
  return products.filter(p => {
    if (filters.category !== "Tất cả" && p.category !== filters.category) return false;
    if (filters.favoritesOnly && !favorites.has(p.id)) return false;
    if (filters.stockOnly && availableStock(p) === 0) return false;
    const haystack = normalizeSearch([p.name, p.specs, p.category, p.tag].join(" "));
    return words.every(word => haystack.includes(word));
  }).sort((a,b) => filters.sort === "low" ? a.price-b.price : filters.sort === "high" ? b.price-a.price : 0);
}

/** @param {number} page @param {number} count @param {number} size */
export function clampPage(page, count, size = 24) {
  return Math.min(Math.max(1, page), Math.max(1, Math.ceil(count / size)));
}
