/* ==========================================================================
   darkmode.js — persisted dark/light theme toggle
   ========================================================================== */

const DARK_MODE_KEY = 'goodstock_dark_mode';

function initDarkMode() {
  const stored = localStorage.getItem(DARK_MODE_KEY);
  if (stored === 'on') document.body.classList.add('dark');

  const toggle = document.getElementById('darkModeToggle');
  if (!toggle) return;

  toggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem(DARK_MODE_KEY, document.body.classList.contains('dark') ? 'on' : 'off');
  });
}
