/** @typedef {import("./catalog").Product} Product */
/** @typedef {{product: Product, quantity: number}} Item */

/** @param {Product} product */
export function availableStock(product) {
  return product.active === 1 && !product.id.startsWith("demo-") &&
    Number.isSafeInteger(product.stock) && product.stock > 0
    ? product.stock : 0;
}

/** @param {Item[]} items @param {Product} product */
export function addCartItem(items, product) {
  const stock = availableStock(product);
  if (stock === 0) return { items, added: false };
  const existing = items.find(item => item.product.id === product.id);
  if (!existing) return { items: [...items, { product, quantity: 1 }], added: true };
  const previous = Number.isSafeInteger(existing.quantity) && existing.quantity > 0
    ? existing.quantity : 0;
  const quantity = Math.min(stock, previous + 1);
  return {
    items: items.map(item => item.product.id === product.id ? { product, quantity } : item),
    added: quantity > previous,
  };
}

/** @param {Item[]} items @param {string} id @param {number} requested */
export function setCartQuantity(items, id, requested) {
  if (!Number.isSafeInteger(requested)) return items;
  return items.map(item => item.product.id === id
    ? { ...item, quantity: Math.min(availableStock(item.product), Math.max(0, requested)) }
    : item).filter(item => item.quantity > 0);
}
