// Run with: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseQuantity,
  totalCents,
  formatMoney,
  validateOrder,
  createOrder,
  saveOrder,
  loadOrders,
  findOrder,
  clearOrders,
  STORAGE_KEY,
} from "../js/store.js";

// Minimal stand-in for window.localStorage
function fakeStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

const good = { size: "M", quantity: "2", name: "Test Shopper", email: "test@example.com" };

test("quantity accepts whole numbers 1-10 only", () => {
  assert.equal(parseQuantity("1"), 1);
  assert.equal(parseQuantity(" 10 "), 10);
  for (const bad of ["0", "11", "-1", "2.5", "abc", "", null, "1e1"]) {
    assert.equal(parseQuantity(bad), null, `should reject ${bad}`);
  }
});

test("total is quantity x $18 in whole cents", () => {
  assert.equal(totalCents(1), 1800);
  assert.equal(totalCents(2), 3600);
  assert.equal(formatMoney(totalCents(2)), "$36.00");
  assert.equal(formatMoney(totalCents(10)), "$180.00");
});

test("valid order passes", () => {
  const r = validateOrder(good);
  assert.equal(r.ok, true);
  assert.deepEqual(r.errors, {});
  assert.equal(r.qty, 2);
});

test("invalid entries are rejected with a message for each field", () => {
  const r = validateOrder({ size: "XXL", quantity: "0", name: " ", email: "nope" });
  assert.equal(r.ok, false);
  assert.ok(r.errors.size);
  assert.ok(r.errors.quantity);
  assert.ok(r.errors.name);
  assert.ok(r.errors.email);
  assert.equal(validateOrder({ ...good, size: null }).ok, false);
});

test("order gets a reference and the right total", () => {
  const order = createOrder(validateOrder(good), "A", new Date("2026-12-08T15:00:00Z"), () => 0);
  assert.match(order.reference, /^CT-261208-[A-Z2-9]{4}$/);
  assert.equal(order.totalCents, 3600);
  assert.equal(order.size, "M");
  assert.equal(order.quantity, 2);
  assert.equal(order.version, "A");
});

test("saved order can be found again (simulates a reload)", () => {
  const storage = fakeStorage();
  const order = createOrder(validateOrder(good), "B");
  saveOrder(storage, order);
  // "Reload": read only from storage, not from the order object in memory
  const found = findOrder(storage, order.reference.toLowerCase());
  assert.equal(found.reference, order.reference);
  assert.equal(found.totalCents, 3600);
  assert.equal(loadOrders(storage).length, 1);
});

test("orders from A and B share one history, newest first", () => {
  const storage = fakeStorage();
  const a = createOrder(validateOrder(good), "A");
  const b = createOrder(validateOrder({ ...good, quantity: "1" }), "B");
  saveOrder(storage, a);
  saveOrder(storage, b);
  const all = loadOrders(storage);
  assert.deepEqual(all.map((o) => o.version), ["B", "A"]);
});

test("broken saved data does not crash the history", () => {
  const storage = fakeStorage();
  storage.setItem(STORAGE_KEY, "{not json");
  assert.deepEqual(loadOrders(storage), []);
  clearOrders(storage);
  assert.equal(storage.getItem(STORAGE_KEY), null);
});
