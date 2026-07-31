/* ==========================================================================
   app.js — shared shell: navbar, footer, toast, product data loading
   Loaded on every page, first.
   ========================================================================== */

const GOODSTOCK = {
  dataUrl: 'data/products.json',
  cartKey: 'goodstock_cart',
};

/* ---------- navbar / footer markup ---------- */

function renderNavbar() {
  const mount = document.getElementById('navbar-mount');
  if (!mount) return;

  const page = document.body.dataset.page || '';

  const links = [
    { href: 'index.html', label: 'Home', key: 'home' },
    { href: 'products.html', label: 'Shop', key: 'products' },
    { href: 'about.html', label: 'About', key: 'about' },
    { href: 'contact.html', label: 'Contact', key: 'contact' },
  ];

  const linkHtml = links
    .map(
      (l) =>
        `<li><a href="${l.href}" class="${l.key === page ? 'active' : ''}">${l.label}</a></li>`
    )
    .join('');

  mount.innerHTML = `
    <nav class="navbar">
      <div class="container nav-inner">
        <a href="index.html" class="brand">GOODSTOCK <span>Est. Inventory Co.</span></a>

        <ul class="nav-links" id="navLinks">${linkHtml}</ul>

        <div class="nav-actions">
          <form class="nav-search" id="navSearchForm">
            <input type="search" id="navSearchInput" placeholder="Search products…" aria-label="Search products" />
          </form>
          <button class="icon-btn" id="darkModeToggle" title="Toggle dark mode" aria-label="Toggle dark mode">◐</button>
          <a class="icon-btn" href="cart.html" title="Cart" aria-label="View cart">
            🛍
            <span class="cart-count" id="cartCount">0</span>
          </a>
          <button class="nav-toggle" id="navToggle" aria-label="Open menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </nav>
  `;

  // mobile menu toggle
  document.getElementById('navToggle').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });

  // search redirect
  document.getElementById('navSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('navSearchInput').value.trim();
    window.location.href = `products.html${q ? '?search=' + encodeURIComponent(q) : ''}`;
  });

  updateCartCount();
}

function renderFooter() {
  const mount = document.getElementById('footer-mount');
  if (!mount) return;

  mount.innerHTML = `
    <footer>
      <div class="container">
        <div class="foot-grid">
          <div>
            <h4 style="margin-bottom:10px;">GOODSTOCK</h4>
            <p style="max-width:32ch;">Well-built goods for daily use — bags, tools, apparel, and home items sourced for durability over trend.</p>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              <li><a href="products.html">All products</a></li>
              <li><a href="products.html?category=Apparel">Apparel</a></li>
              <li><a href="products.html?category=Home">Home</a></li>
              <li><a href="products.html?category=Tools">Tools</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="about.html">About</a></li>
              <li><a href="contact.html">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4>Account</h4>
            <ul>
              <li><a href="cart.html">Cart</a></li>
              <li><a href="checkout.html">Checkout</a></li>
            </ul>
          </div>
        </div>
        <div class="foot-bottom">
          <span>© ${new Date().getFullYear()} GOODSTOCK Inventory Co.</span>
          <span>Built as a coursework demo — not a real store</span>
        </div>
      </div>
    </footer>
  `;
}

/* ---------- toast ---------- */

let toastTimer = null;
function showToast(message) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- product data ---------- */

let productCache = null;

async function loadProducts() {
  if (productCache) return productCache;
  try {
    const res = await fetch(GOODSTOCK.dataUrl);
    if (!res.ok) throw new Error('Network response was not ok');
    productCache = await res.json();
    return productCache;
  } catch (err) {
    console.error('Failed to load products.json — are you running a local server?', err);
    return [];
  }
}

function formatPrice(n) {
  return '$' + Number(n).toFixed(2);
}

function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

/* ---------- boot ---------- */

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
  renderFooter();
  if (typeof initDarkMode === 'function') initDarkMode();
});
