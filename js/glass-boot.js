// Applies the saved theme before first paint, so the page never flashes the
// default colours. Loaded in <head>; the rest of the glass code is in glass.js.
(function () {
  var root = document.documentElement, th = null;
  try { th = JSON.parse(localStorage.getItem('cb_theme') || 'null'); } catch (e) { }

  // No saved theme, or the pre-glass default: glass is on.
  var legacy = !th || (!th.v && (!th.preset || th.preset === 'professional'));
  var glass = legacy || !!(th.glass && th.glass.on !== false);
  root.setAttribute('data-ui', glass ? 'glass' : 'classic');

  if (!legacy) {
    if (th.vars) for (var k in th.vars) if (/^[a-z0-9]+$/.test(k)) root.style.setProperty('--' + k, th.vars[k]);
    if (th.radius) root.style.setProperty('--R', th.radius);
    if (th.glass && th.glass.blur) root.style.setProperty('--gl-blur', th.glass.blur + 'px');
    if (th.glass && th.glass.op) root.style.setProperty('--gl-op', th.glass.op + '%');
  }

  var bg = (!legacy && th.vars && th.vars.bg) || '#eef1f5';
  var n = parseInt(String(bg).replace('#', ''), 16);
  if (!isNaN(n)) {
    var lum = (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255;
    root.setAttribute('data-tone', lum < 0.5 ? 'dark' : 'light');
  }
})();
