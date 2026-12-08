// Common Thread demo store logic.
// Pure functions plus a small storage wrapper, shared by Version A and Version B.
// No real orders, payments or emails. Orders live only in this browser (localStorage).

export const PRODUCT = {
  id: "white-tee",
  name: "Common Thread white T-shirt",
  priceCents: 1800, // fictional sample price: $18.00
};

export const SIZES = ["S", "M", "L", "XL"];
export const MIN_QTY = 1;
export const MAX_QTY = 10;
export const STORAGE_KEY = "common-thread-demo-orders";

export function formatMoney(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

// Returns the number if the text is a whole number in range, otherwise null.
export function parseQuantity(raw) {
  const text = String(raw ?? "").trim();
  if (!/^\d+$/.test(text)) return null;
  const qty = Number(text);
  if (qty < MIN_QTY || qty > MAX_QTY) return null;
  return qty;
}

export function totalCents(qty) {
  return PRODUCT.priceCents * qty;
}

// Checks everything the order form sends. Returns { ok, errors, order fields }.
export function validateOrder({ size, quantity, name, email }) {
  const errors = {};
  if (!SIZES.includes(size)) errors.size = "Choose a size: S, M, L or XL.";
  const qty = parseQuantity(quantity);
  if (qty === null) {
    errors.quantity = `Enter a whole number from ${MIN_QTY} to ${MAX_QTY}.`;
  }
  const cleanName = String(name ?? "").trim();
  if (cleanName.length < 2) errors.name = "Enter a demo name (2 or more letters).";
  const cleanEmail = String(email ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.email = "Enter a demo email like test@example.com.";
  }
  const ok = Object.keys(errors).length === 0;
  return { ok, errors, size, qty, name: cleanName, email: cleanEmail };
}

export function makeReference(date = new Date(), random = Math.random) {
  const stamp = date.toISOString().slice(2, 10).replaceAll("-", "");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i += 1) {
    code += alphabet[Math.floor(random() * alphabet.length)];
  }
  return `CT-${stamp}-${code}`;
}

export function createOrder(valid, version, date = new Date(), random = Math.random) {
  return {
    reference: makeReference(date, random),
    createdAt: date.toISOString(),
    version,
    product: PRODUCT.name,
    size: valid.size,
    quantity: valid.qty,
    unitCents: PRODUCT.priceCents,
    totalCents: totalCents(valid.qty),
    name: valid.name,
    email: valid.email,
  };
}

// Storage wrapper. `storage` is window.localStorage in the browser, or a fake in tests.
export function loadOrders(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrder(storage, order) {
  const orders = loadOrders(storage);
  orders.unshift(order);
  storage.setItem(STORAGE_KEY, JSON.stringify(orders));
  return orders;
}

export function findOrder(storage, reference) {
  const ref = String(reference ?? "").trim().toUpperCase();
  return loadOrders(storage).find((o) => o.reference === ref) ?? null;
}

export function clearOrders(storage) {
  storage.removeItem(STORAGE_KEY);
}
