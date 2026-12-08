// Order history page: lists demo orders saved in this browser and lets you look one up.
import { loadOrders, findOrder, clearOrders, formatMoney } from "./store.js";

const list = document.querySelector("#order-list");
const empty = document.querySelector("#empty");
const lookupForm = document.querySelector("#lookup-form");
const lookupResult = document.querySelector("#lookup-result");
const clearBtn = document.querySelector("#clear-orders");

function describe(o) {
  const when = new Date(o.createdAt).toLocaleString();
  return `${o.quantity} × size ${o.size} · ${formatMoney(o.totalCents)} · placed in Version ${o.version} · ${when}`;
}

function render() {
  let orders = [];
  try {
    orders = loadOrders(localStorage);
  } catch {
    orders = [];
  }
  list.replaceChildren();
  empty.hidden = orders.length > 0;
  clearBtn.disabled = orders.length === 0;
  for (const o of orders) {
    const li = document.createElement("li");
    li.className = "order";
    const ref = document.createElement("strong");
    ref.className = "order-ref";
    ref.textContent = o.reference;
    const details = document.createElement("span");
    details.textContent = describe(o);
    li.append(ref, details);
    list.append(li);
  }
}

lookupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const ref = new FormData(lookupForm).get("reference");
  const found = findOrder(localStorage, ref);
  lookupResult.hidden = false;
  lookupResult.textContent = found
    ? `Found ${found.reference}: ${describe(found)}`
    : `No demo order with reference "${String(ref).trim()}" in this browser.`;
});

clearBtn.addEventListener("click", () => {
  if (!confirm("Delete all demo orders saved in this browser?")) return;
  clearOrders(localStorage);
  lookupResult.hidden = true;
  render();
});

render();
