const UNIT_PRICE = 38;
const STORAGE_KEY = "nullset_demo_orders_v1";
const VERSION_STORAGE_KEY = "nullset_active_version_v1";

const btnVersionA = document.getElementById("btn-version-a");
const btnVersionB = document.getElementById("btn-version-b");
const storyFrame = document.getElementById("story-frame");

const form = document.getElementById("checkout-form");
const quantitySelect = document.getElementById("quantity");
const emailInput = document.getElementById("demo-email");
const summarySize = document.getElementById("summary-size");
const summaryMath = document.getElementById("summary-math");
const summarySubtotal = document.getElementById("summary-subtotal");
const summaryTotal = document.getElementById("summary-total");
const feedbackBanner = document.getElementById("feedback-banner");
const historyList = document.getElementById("history-list");
const orderCount = document.getElementById("order-count");
const clearHistoryBtn = document.getElementById("clear-history");

let activeVersion = localStorage.getItem(VERSION_STORAGE_KEY) || "Version A";

function setVersion(version) {
  activeVersion = version === "Version B" ? "Version B" : "Version A";
  localStorage.setItem(VERSION_STORAGE_KEY, activeVersion);
  const isB = activeVersion === "Version B";
  storyFrame.hidden = !isB;
  btnVersionA.setAttribute("aria-pressed", String(!isB));
  btnVersionB.setAttribute("aria-pressed", String(isB));
}

btnVersionA.addEventListener("click", () => setVersion("Version A"));
btnVersionB.addEventListener("click", () => setVersion("Version B"));
setVersion(activeVersion);

function getSelectedSize() {
  const checked = form.querySelector('input[name="size"]:checked');
  return checked ? checked.value : "";
}

function updateSummary() {
  const size = getSelectedSize();
  const qty = Number(quantitySelect.value) || 1;
  const total = qty * UNIT_PRICE;

  summarySize.textContent = size || "None selected";
  summaryMath.textContent = `${qty} × $${UNIT_PRICE}.00`;
  summarySubtotal.textContent = `$${total}.00`;
  summaryTotal.textContent = `$${total}.00`;
}

form.addEventListener("change", updateSummary);

function loadOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function renderOrders() {
  const orders = loadOrders();
  orderCount.textContent = String(orders.length);
  historyList.innerHTML = "";

  if (orders.length === 0) {
    const empty = document.createElement("li");
    empty.className = "history-item";
    empty.textContent = "No demo orders saved yet. Place an order above to test reload persistence.";
    historyList.appendChild(empty);
    return;
  }

  for (const order of orders) {
    const li = document.createElement("li");
    li.className = "history-item";

    const left = document.createElement("span");
    const refSpan = document.createElement("span");
    refSpan.className = "history-ref";
    refSpan.textContent = order.ref;
    left.appendChild(refSpan);
    left.appendChild(
      document.createTextNode(` · Size ${order.size} · Qty ${order.qty} (${order.version})`)
    );

    const right = document.createElement("strong");
    right.textContent = `$${order.total}.00`;

    li.appendChild(left);
    li.appendChild(right);
    historyList.appendChild(li);
  }
}

function showMessage(text, type) {
  feedbackBanner.className = `alert ${type === "error" ? "alert-error" : "alert-success"}`;
  feedbackBanner.textContent = text;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const size = getSelectedSize();
  const qty = Number(quantitySelect.value);
  const email = emailInput.value.trim();

  if (!size) {
    showMessage("Error: Please select a T-shirt size (S, M, L, or XL) before placing a demo order.", "error");
    return;
  }

  if (!Number.isInteger(qty) || qty < 1 || qty > 5) {
    showMessage("Error: Quantity must be between 1 and 5.", "error");
    return;
  }

  if (!email || !email.includes("@") || !email.includes(".")) {
    showMessage("Error: Enter a valid demo email format (for example, demo@example.test).", "error");
    return;
  }

  const total = qty * UNIT_PRICE;
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const ref = `NS-2026-${randomCode}`;

  const orders = loadOrders();
  orders.unshift({
    ref,
    size,
    qty,
    total,
    version: activeVersion,
    createdAt: new Date().toLocaleTimeString(),
  });
  saveOrders(orders);
  renderOrders();

  showMessage(
    `Confirmed! Order ${ref} (${size} × ${qty}, Total: $${total}.00) saved via ${activeVersion}. Reload the page to verify persistence.`,
    "success"
  );
  emailInput.value = "";
});

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  feedbackBanner.className = "";
  feedbackBanner.textContent = "";
  renderOrders();
});

updateSummary();
renderOrders();