/* ==========================================================================
   products.js — product card markup + products.html + product.html
   ========================================================================== */

function productCardHtml(p) {
  const badges = (p.tags || [])
    .map((t) => `<span class="tag ${t === 'bestseller' ? 'tag-mustard' : 'tag-teal'}">${t}</span>`)
    .join('');

  return `
    <article class="product-card">
      <a href="product.html?id=${p.id}" class="card-media">
        <span class="card-sku-tag">${p.id}</span>
        <div class="card-badges">${badges}</div>
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
      </a>
      <div class="card-body">
        <span class="card-category">${p.category}</span>
        <h3 class="card-name"><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <div class="card-footer">
          <span class="card-price">${formatPrice(p.price)}</span>
          <button class="card-add" title="Add to cart" data-add="${p.id}">+</button>
        </div>
      </div>
    </article>
  `;
}

function renderProductGrid(mountId, products) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  if (products.length === 0) {
    mount.innerHTML = '';
    return;
  }
  mount.innerHTML = products.map(productCardHtml).join('');

  mount.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      addToCart(btn.dataset.add, 1);
    });
  });
}

/* ---------- products.html: catalog page ---------- */

async function initProductsPage() {
  const grid = document.getElementById('productGrid');
  if (!grid) return; // not on this page

  const products = await loadProducts();
  const emptyEl = document.getElementById('catalogEmpty');
  const countEl = document.getElementById('resultCount');
  const sortSelect = document.getElementById('sortSelect');

  const state = {
    category: getParam('category') || 'All',
    search: getParam('search') || '',
    sort: 'featured',
  };

  function run() {
    let list = filterByCategory(products, state.category);
    list = searchProducts(list, state.search);
    list = sortProducts(list, state.sort);

    renderProductGrid('productGrid', list);
    countEl.textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
    emptyEl.style.display = list.length === 0 ? 'block' : 'none';
    grid.style.display = list.length === 0 ? 'none' : 'grid';

    renderFilterChips(products, state.category, (category) => {
      state.category = category;
      run();
    });
  }

  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    run();
  });

  initPageSearch((val) => {
    state.search = val;
    run();
  });

  run();
}

/* ---------- product.html: detail page ---------- */

async function initProductDetailPage() {
  const mount = document.getElementById('pdpMount');
  if (!mount) return; // not on this page

  const id = getParam('id');
  const products = await loadProducts();
  const product = products.find((p) => p.id === id);

  if (!product) {
    mount.innerHTML = `
      <div class="empty-state">
        <span class="eyebrow">Not found</span>
        <h2>We couldn't find that item</h2>
        <p>It may have been removed from the catalog.</p>
        <a href="products.html" class="btn">Back to shop</a>
      </div>`;
    return;
  }

  document.title = `${product.name} — GOODSTOCK`;

  mount.innerHTML = `
    <div class="pdp">
      <div class="pdp-media"><img src="${product.image}" alt="${product.name}" /></div>
      <div class="pdp-info">
        <span class="eyebrow">${product.category} · <span class="sku">${product.id}</span></span>
        <h1>${product.name}</h1>
        <div class="pdp-price-row">
          <span class="pdp-price">${formatPrice(product.price)}</span>
          <span class="pdp-stock">${product.stock} in stock</span>
        </div>
        <p class="pdp-desc">${product.description}</p>

        <div class="qty-row">
          <div class="qty-control">
            <button type="button" id="qtyDec">−</button>
            <input type="number" id="qtyInput" value="1" min="1" max="${product.stock}" />
            <button type="button" id="qtyInc">+</button>
          </div>
          <button class="btn" id="addToCartBtn">Add to Cart</button>
        </div>

        <table class="pdp-meta-table">
          <tr><td>Category</td><td>${product.category}</td></tr>
          <tr><td>Rating</td><td>${product.rating} / 5</td></tr>
          <tr><td>SKU</td><td class="sku">${product.id}</td></tr>
          <tr><td>Shipping</td><td>Flat $6.50, 3–5 business days</td></tr>
        </table>
      </div>
    </div>
  `;

  const qtyInput = document.getElementById('qtyInput');
  document.getElementById('qtyInc').addEventListener('click', () => {
    qtyInput.value = Math.min(product.stock, parseInt(qtyInput.value, 10) + 1);
  });
  document.getElementById('qtyDec').addEventListener('click', () => {
    qtyInput.value = Math.max(1, parseInt(qtyInput.value, 10) - 1);
  });
  document.getElementById('addToCartBtn').addEventListener('click', () => {
    addToCart(product.id, parseInt(qtyInput.value, 10) || 1);
  });

  // related products: same category, excluding current
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const relatedMount = document.getElementById('relatedGrid');
  if (relatedMount && related.length) {
    document.getElementById('relatedSection').style.display = 'block';
    renderProductGrid('relatedGrid', related);
  }
}

/* ---------- index.html: featured products ---------- */

async function initFeaturedProducts() {
  const mount = document.getElementById('featuredGrid');
  if (!mount) return;
  const products = await loadProducts();
  const featured = products.filter((p) => (p.tags || []).includes('bestseller')).slice(0, 4);
  renderProductGrid('featuredGrid', featured.length ? featured : products.slice(0, 4));
}

document.addEventListener('DOMContentLoaded', () => {
  initProductsPage();
  initProductDetailPage();
  initFeaturedProducts();
});
