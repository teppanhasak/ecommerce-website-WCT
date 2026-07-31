/* ==========================================================================
   cart.js — cart storage (localStorage) + cart.html rendering
   ========================================================================== */

/* ---------- storage model ----------
   cart = { "GS-1001": 2, "GS-1004": 1, ... }  (id -> quantity)
------------------------------------------------------------------------- */

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(GOODSTOCK.cartKey)) || {};
  } catch {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem(GOODSTOCK.cartKey, JSON.stringify(cart));
  updateCartCount();
}

function addToCart(id, qty = 1) {
  const cart = getCart();
  cart[id] = (cart[id] || 0) + qty;
  saveCart(cart);
  showToast('Added to cart');
}

function setCartQty(id, qty) {
  const cart = getCart();
  if (qty <= 0) {
    delete cart[id];
  } else {
    cart[id] = qty;
  }
  saveCart(cart);
}

function removeFromCart(id) {
  const cart = getCart();
  delete cart[id];
  saveCart(cart);
  showToast('Removed from cart');
}

function clearCart() {
  localStorage.removeItem(GOODSTOCK.cartKey);
  updateCartCount();
}

function cartItemCount() {
  const cart = getCart();
  return Object.values(cart).reduce((sum, q) => sum + q, 0);
}

function updateCartCount() {
  const el = document.getElementById('cartCount');
  if (el) el.textContent = cartItemCount();
}

/* ---------- totals ---------- */

const SHIPPING_FLAT = 6.5;
const TAX_RATE = 0.08;

async function getCartLines() {
  const cart = getCart();
  const products = await loadProducts();
  return Object.entries(cart)
    .map(([id, qty]) => {
      const product = products.find((p) => p.id === id);
      if (!product) return null;
      return { product, qty, lineTotal: product.price * qty };
    })
    .filter(Boolean);
}

function computeTotals(lines, promoDiscount = 0) {
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const shipping = lines.length === 0 ? 0 : SHIPPING_FLAT;
  const discount = subtotal * promoDiscount;
  const taxable = Math.max(subtotal - discount, 0);
  const tax = taxable * TAX_RATE;
  const total = taxable + tax + shipping;
  return { subtotal, shipping, discount, tax, total };
}

/* ---------- cart.html rendering ---------- */

async function renderCartPage() {
  const listEl = document.getElementById('cartList');
  const emptyEl = document.getElementById('cartEmpty');
  const summaryEl = document.getElementById('cartSummary');
  if (!listEl) return; // not on cart page

  const lines = await getCartLines();

  if (lines.length === 0) {
    listEl.style.display = 'none';
    summaryEl.style.display = 'none';
    emptyEl.style.display = 'block';
    return;
  }

  listEl.style.display = 'block';
  summaryEl.style.display = 'block';
  emptyEl.style.display = 'none';

  listEl.innerHTML = lines
    .map(
      ({ product, qty, lineTotal }) => `
      <div class="cart-row" data-id="${product.id}">
        <img class="cart-thumb" src="${product.image}" alt="${product.name}" />
        <div>
          <p class="cart-item-name">${product.name}</p>
          <span class="cart-item-price">${formatPrice(product.price)} · <span class="sku">${product.id}</span></span>
        </div>
        <div class="cart-qty">
          <button type="button" data-action="dec">−</button>
          <input type="number" min="1" value="${qty}" data-action="input" />
          <button type="button" data-action="inc">+</button>
        </div>
        <div class="cart-line-total">${formatPrice(lineTotal)}</div>
        <button class="cart-remove" data-action="remove">Remove</button>
      </div>`
    )
    .join('');

  applyPromoAndRenderSummary();

  listEl.querySelectorAll('.cart-row').forEach((row) => {
    const id = row.dataset.id;
    const input = row.querySelector('input');

    row.querySelector('[data-action="inc"]').addEventListener('click', () => {
      setCartQty(id, parseInt(input.value, 10) + 1);
      renderCartPage();
    });
    row.querySelector('[data-action="dec"]').addEventListener('click', () => {
      setCartQty(id, parseInt(input.value, 10) - 1);
      renderCartPage();
    });
    input.addEventListener('change', () => {
      setCartQty(id, Math.max(1, parseInt(input.value, 10) || 1));
      renderCartPage();
    });
    row.querySelector('[data-action="remove"]').addEventListener('click', () => {
      removeFromCart(id);
      renderCartPage();
    });
  });
}

let appliedPromoDiscount = 0;

async function applyPromoAndRenderSummary() {
  const lines = await getCartLines();
  const totals = computeTotals(lines, appliedPromoDiscount);
  const summaryEl = document.getElementById('cartSummary');
  if (!summaryEl) return;

  summaryEl.innerHTML = `
    <h3 style="margin-bottom:18px;">Order Summary</h3>
    <div class="summary-row"><span>Subtotal</span><span>${formatPrice(totals.subtotal)}</span></div>
    ${totals.discount > 0 ? `<div class="summary-row"><span>Promo discount</span><span>−${formatPrice(totals.discount)}</span></div>` : ''}
    <div class="summary-row"><span>Shipping</span><span>${formatPrice(totals.shipping)}</span></div>
    <div class="summary-row"><span>Tax (8%)</span><span>${formatPrice(totals.tax)}</span></div>
    <div class="summary-row total"><span>Total</span><span>${formatPrice(totals.total)}</span></div>

    <form class="promo-row" id="promoForm">
      <input type="text" id="promoInput" placeholder="Promo code" />
      <button class="btn btn-outline btn-sm" type="submit">Apply</button>
    </form>

    <a href="checkout.html" class="btn btn-block">Proceed to Checkout</a>
  `;

  const promoForm = document.getElementById('promoForm');
  if (promoForm) {
    promoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('promoInput').value.trim().toUpperCase();
      if (code === 'GOODSTOCK10') {
        appliedPromoDiscount = 0.1;
        showToast('Promo applied — 10% off');
      } else {
        appliedPromoDiscount = 0;
        showToast('Invalid promo code');
      }
      applyPromoAndRenderSummary();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();
});
