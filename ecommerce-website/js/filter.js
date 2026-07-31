/* ==========================================================================
   filter.js — category filtering + sorting for the products grid
   ========================================================================== */

function getCategories(products) {
  return ['All', ...new Set(products.map((p) => p.category))];
}

function filterByCategory(products, category) {
  if (!category || category === 'All') return products;
  return products.filter((p) => p.category === category);
}

function sortProducts(products, sortKey) {
  const list = [...products];
  switch (sortKey) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'rating-desc':
      return list.sort((a, b) => b.rating - a.rating);
    case 'name-asc':
      return list.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return list; // 'featured' — keep catalog order
  }
}

/* Renders the category chip bar into #filterBar and wires click handlers.
   `onSelect(category)` is called whenever the active chip changes. */
function renderFilterChips(products, activeCategory, onSelect) {
  const bar = document.getElementById('filterBar');
  if (!bar) return;

  const categories = getCategories(products);
  bar.innerHTML = categories
    .map(
      (c) =>
        `<button class="chip ${c === activeCategory ? 'active' : ''}" data-category="${c}">${c}</button>`
    )
    .join('');

  bar.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => onSelect(chip.dataset.category));
  });
}
