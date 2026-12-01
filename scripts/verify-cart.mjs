import assert from "node:assert/strict";
import { addCartItem, setCartQuantity, availableStock } from "../lib/cart-state.mjs";

const product = { id: "real", active: 1, stock: 2 };
let checks = 0;
function check(name, run) { run(); checks++; console.log("PASS " + name); }
check("cannot add unavailable, inactive or demo products", () => {
  for (const p of [{...product, stock: 0}, {...product, stock: -1}, {...product, stock: NaN}, {...product, stock: 1.5}, {...product, active: 0}, {...product, id: "demo-test"}]) {
    assert.equal(availableStock(p), 0);
    assert.deepEqual(addCartItem([], p), {items: [], added: false});
  }
});
const first = addCartItem([], product);
const second = addCartItem(first.items, product);
check("adds and increments up to available stock", () => {
  assert.equal(first.added, true);
  assert.equal(first.items[0].quantity, 1);
  assert.equal(second.items[0].quantity, 2);
  assert.equal(addCartItem(second.items, product).added, false);
  assert.equal(addCartItem(second.items, product).items[0].quantity, 2);
});
check("refreshes snapshot and caps quantity when stock drops", () => {
  const refreshed = addCartItem(second.items, {...product, stock: 1});
  assert.equal(refreshed.added, false);
  assert.equal(refreshed.items[0].quantity, 1);
  assert.equal(refreshed.items[0].product.stock, 1);
});
check("rejects noninteger quantities and caps oversized values", () => {
  for (const invalid of [NaN, Infinity, -Infinity, 1.5, Number.MAX_SAFE_INTEGER+1]) {
    assert.equal(setCartQuantity(first.items, product.id, invalid), first.items);
  }
  assert.equal(setCartQuantity(first.items, product.id, 100).at(0).quantity, 2);
});
check("zero and negative quantities remove item", () => {
  assert.deepEqual(setCartQuantity(first.items, product.id, 0), []);
  assert.deepEqual(setCartQuantity(first.items, product.id, -1), []);
});
check("unrelated product is unchanged", () => {
  const other = {id: "other", active: 1, stock: 4};
  const combined = addCartItem(first.items, other).items;
  assert.equal(setCartQuantity(combined, product.id, 0)[0].product.id, "other");
});
console.log(checks + " cart regression checks passed.");
