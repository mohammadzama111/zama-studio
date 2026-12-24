/* Zama shared theme - soft white default, dark on demand, choice remembered.
 *
 * Usage on a page:
 *   <link rel="stylesheet" href="/theme.css">
 *   <script src="/theme.js" defer></script>       (put it in <head> before the CSS paints)
 *   <button id="theme" type="button" aria-label="Theme">&#9789;</button>
 *
 * Optional: <html data-theme-default="dark"> to start dark instead of soft white.
 * The system preference is respected only when the person has never chosen.
 */
(function () {
  var KEY = 'zamaTheme';
  var store = null;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function systemPrefersDark() {
    try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; }
  }

  function initial() {
    var s = saved();
    if (s === 'light' || s === 'dark') return s;
    var attr = document.documentElement.getAttribute('data-theme-default');
    if (attr === 'light' || attr === 'dark') return attr;
    return systemPrefersDark() ? 'dark' : 'light';
  }

  function paint(t) {
    document.documentElement.setAttribute('data-theme', t);
    var b = document.getElementById('theme');
    if (b) {
      b.textContent = t === 'dark' ? '\u2600' : '\u263e';
      b.setAttribute('aria-label', t === 'dark' ? 'Light theme' : 'Dark theme');
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    }
  }

  function set(t) {
    if (t !== 'light' && t !== 'dark') t = 'light';
    try { localStorage.setItem(KEY, t); } catch (e) {}
    paint(t);
  }

  function toggle() {
    set(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  }

  paint(initial());

  document.addEventListener('DOMContentLoaded', function () {
    paint(document.documentElement.getAttribute('data-theme'));
    var b = document.getElementById('theme');
    if (b) b.addEventListener('click', toggle);
  });

  window.ZamaTheme = { set: set, toggle: toggle, current: function () {
    return document.documentElement.getAttribute('data-theme');
  } };
})();
