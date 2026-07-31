/* ==========================================================================
   checkout.js — checkout.html: mini order summary + form + fake order placement
   ========================================================================== */

async function renderCheckoutSummary() {
  const mount = document.getElementById('checkoutSummary');
  if (!mount) return;

  const lines = await getCartLines();

  if (lines.length === 0) {
    mount.innerHTML = `<p>Your cart is empty. <a href="products.html">Go shop first →</a></p>`;
    document.getElementById('placeOrderBtn').disabled = true;
    return;
  }

  const totals = computeTotals(lines);

  mount.innerHTML = `
    <div class="mini-cart-list">
      ${lines
        .map(
          ({ product, qty, lineTotal }) => `
        <div class="mini-cart-row">
          <img src="${product.image}" alt="${product.name}" />
          <div>
            <div class="name">${product.name}</div>
            <div class="meta">Qty ${qty} · ${product.id}</div>
          </div>
          <div class="price">${formatPrice(lineTotal)}</div>
        </div>`
        )
        .join('')}
    </div>
    <div class="summary-row"><span>Subtotal</span><span>${formatPrice(totals.subtotal)}</span></div>
    <div class="summary-row"><span>Shipping</span><span>${formatPrice(totals.shipping)}</span></div>
    <div class="summary-row"><span>Tax</span><span>${formatPrice(totals.tax)}</span></div>
    <div class="summary-row total"><span>Total</span><span>${formatPrice(totals.total)}</span></div>
  `;
}

function setupPayOptions() {
  const options = document.querySelectorAll('.pay-option');
  options.forEach((opt) => {
    opt.addEventListener('click', () => {
      options.forEach((o) => o.classList.remove('selected'));
      opt.classList.add('selected');
      opt.querySelector('input').checked = true;
    });
  });
}

function setupCheckoutForm() {
  const form = document.getElementById('checkoutForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const orderId = 'GS-ORD-' + Math.floor(100000 + Math.random() * 900000);

    document.getElementById('checkoutFormWrap').style.display = 'none';
    const confirm = document.getElementById('orderConfirm');
    confirm.style.display = 'block';
    document.getElementById('confirmOrderId').textContent = orderId;

    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderCheckoutSummary();
  setupPayOptions();
  setupCheckoutForm();
});
