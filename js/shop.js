// Product page behaviour shared by Version A and Version B.
import {
  PRODUCT,
  formatMoney,
  parseQuantity,
  totalCents,
  validateOrder,
  createOrder,
  saveOrder,
} from "./store.js";

const form = document.querySelector("#order-form");
const version = document.body.dataset.version; // "A" or "B"
const totalOut = document.querySelector("#live-total");
const qtyInput = form.querySelector("#quantity");
const confirmBox = document.querySelector("#confirmation");
const storageWarning = document.querySelector("#storage-warning");

function storageAvailable() {
  try {
    const key = "__ct_test__";
    localStorage.setItem(key, "1");
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

if (!storageAvailable()) storageWarning.hidden = false;

function updateTotal() {
  const qty = parseQuantity(qtyInput.value);
  totalOut.textContent =
    qty === null
      ? "Enter a quantity from 1 to 10"
      : `${qty} × ${formatMoney(PRODUCT.priceCents)} = ${formatMoney(totalCents(qty))}`;
}

function showErrors(errors) {
  for (const field of ["size", "quantity", "name", "email"]) {
    const msg = document.querySelector(`#${field}-error`);
    const inputs = form.querySelectorAll(`[name="${field}"]`);
    if (errors[field]) {
      msg.textContent = errors[field];
      msg.hidden = false;
      inputs.forEach((i) => i.setAttribute("aria-invalid", "true"));
    } else {
      msg.hidden = true;
      inputs.forEach((i) => i.removeAttribute("aria-invalid"));
    }
  }
  const first = ["size", "quantity", "name", "email"].find((f) => errors[f]);
  if (first) form.querySelector(`[name="${first}"]`).focus();
}

qtyInput.addEventListener("input", updateTotal);
form.querySelectorAll("[data-step]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const current = parseQuantity(qtyInput.value) ?? 1;
    const next = Math.min(10, Math.max(1, current + Number(btn.dataset.step)));
    qtyInput.value = String(next);
    updateTotal();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const result = validateOrder({
    size: data.get("size"),
    quantity: data.get("quantity"),
    name: data.get("name"),
    email: data.get("email"),
  });
  showErrors(result.errors);
  if (!result.ok) {
    confirmBox.hidden = true;
    return;
  }
  const order = createOrder(result, version);
  try {
    saveOrder(localStorage, order);
  } catch {
    storageWarning.hidden = false;
    return;
  }
  confirmBox.querySelector("[data-ref]").textContent = order.reference;
  confirmBox.querySelector("[data-summary]").textContent =
    `${order.quantity} × size ${order.size} · total ${formatMoney(order.totalCents)}`;
  confirmBox.hidden = false;
  confirmBox.focus();
  form.reset();
  qtyInput.value = "1";
  updateTotal();
});

updateTotal();
