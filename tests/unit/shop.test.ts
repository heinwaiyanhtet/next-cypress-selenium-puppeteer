import assert from "node:assert/strict";
import test from "node:test";
import {
  addItem,
  cartTotals,
  filterProducts,
  updateQuantity,
} from "../../src/lib/shop";

test("search ignores case and surrounding whitespace while respecting category", () => {
  assert.deepEqual(
    filterProducts("  HEADPHONES  ", "All").map((p) => p.id),
    ["studio-headphones"],
  );
  assert.deepEqual(filterProducts("headphones", "Workspace"), []);
  assert.deepEqual(filterProducts("no such product", "All"), []);
  assert.equal(filterProducts("", "All").length, 6);
});

test("adding the same product merges quantities without changing the input cart", () => {
  const initial = [{ productId: "studio-headphones", quantity: 1 }];
  assert.deepEqual(addItem(initial, "studio-headphones"), [
    { productId: "studio-headphones", quantity: 2 },
  ]);
  assert.deepEqual(initial, [{ productId: "studio-headphones", quantity: 1 }]);
});

test("cart totals use quantities and integer cents across different products", () => {
  assert.deepEqual(
    cartTotals([
      { productId: "studio-headphones", quantity: 2 },
      { productId: "usb-c-hub", quantity: 1 },
    ]),
    { count: 3, subtotal: 30700 },
  );
  assert.deepEqual(cartTotals([]), { count: 0, subtotal: 0 });
});

test("changing quantities and removing an item update totals", () => {
  const cart = [{ productId: "studio-headphones", quantity: 1 }];
  const updated = updateQuantity(cart, "studio-headphones", 2);
  assert.deepEqual(cartTotals(updated), { count: 2, subtotal: 25800 });
  assert.deepEqual(updateQuantity(updated, "studio-headphones", 0), []);
});

test("unknown items and invalid quantities cannot corrupt the cart", () => {
  const cart = [{ productId: "studio-headphones", quantity: 1 }];
  assert.deepEqual(addItem(cart, "missing-product"), cart);
  for (const quantity of [-1, 1.5, NaN, Infinity, 11]) {
    assert.deepEqual(updateQuantity(cart, "studio-headphones", quantity), cart);
  }
  assert.deepEqual(
    addItem(
      [{ productId: "studio-headphones", quantity: 10 }],
      "studio-headphones",
    ),
    [{ productId: "studio-headphones", quantity: 10 }],
  );
});
