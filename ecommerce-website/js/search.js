/* ==========================================================================
   search.js — text search matching against the product catalog
   ========================================================================== */

function searchProducts(products, query) {
  if (!query || !query.trim()) return products;
  const q = query.trim().toLowerCase();

  return products.filter((p) => {
    const haystack = [p.name, p.category, p.description, p.id].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

/* Wires up the in-page search box on products.html.
   Reads/writes the `search` URL param and re-runs the shared render pipeline. */
function initPageSearch(onChange) {
  const input = document.getElementById('pageSearchInput');
  if (!input) return;

  const existing = getParam('search');
  if (existing) input.value = existing;

  let debounceTimer = null;
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => onChange(input.value), 180);
  });
}
