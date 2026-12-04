// ConstroBill Pro — soft-light glass behaviour.
// Loaded at the end of <body>, after the app scripts. It keeps <html data-ui>
// in step with the theme and drives the glass controls. Settings are stored in
// cb_theme (currentTheme.glass), which is already synced to the cloud.
(function () {
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // ── Translations (existing entries win) ──
  const TR = {
    lo: {
      'Glass Effect': 'ເອັບເຟັກແກ້ວ', 'Glass effect': 'ເອັບເຟັກແກ້ວ',
      'Frosted glass surfaces': 'ພື້ນຜິວແກ້ວຝ້າ',
      'Translucent cards, menus and dialogs': 'ບັດ, ເມນູ ແລະ ກ່ອງຂໍ້ຄວາມແບບໂປ່ງແສງ',
      'Blur': 'ຄວາມມົວ', 'Opacity': 'ຄວາມທຶບ',
      'Soft Glass': 'ແກ້ວອ່ອນ', 'Mint Glass': 'ແກ້ວມິ້ນ', 'Night Glass': 'ແກ້ວກາງຄືນ',
      'Smooth (12px)': 'ມົນ (12px)',
      'Turn the glass effect on or off (Alt+G)': 'ເປີດ ຫຼື ປິດເອັບເຟັກແກ້ວ (Alt+G)',
      'Glass effect on': 'ເປີດເອັບເຟັກແກ້ວແລ້ວ', 'Glass effect off': 'ປິດເອັບເຟັກແກ້ວແລ້ວ'
    },
    th: {
      'Glass Effect': 'เอฟเฟกต์กระจก', 'Glass effect': 'เอฟเฟกต์กระจก',
      'Frosted glass surfaces': 'พื้นผิวกระจกฝ้า',
      'Translucent cards, menus and dialogs': 'การ์ด เมนู และกล่องโต้ตอบแบบโปร่งแสง',
      'Blur': 'ความเบลอ', 'Opacity': 'ความทึบ',
      'Soft Glass': 'กระจกนุ่ม', 'Mint Glass': 'กระจกมิ้นต์', 'Night Glass': 'กระจกราตรี',
      'Smooth (12px)': 'มน (12px)',
      'Turn the glass effect on or off (Alt+G)': 'เปิดหรือปิดเอฟเฟกต์กระจก (Alt+G)',
      'Glass effect on': 'เปิดเอฟเฟกต์กระจกแล้ว', 'Glass effect off': 'ปิดเอฟเฟกต์กระจกแล้ว'
    },
    zh: {
      'Glass Effect': '玻璃效果', 'Glass effect': '玻璃效果',
      'Frosted glass surfaces': '磨砂玻璃界面',
      'Translucent cards, menus and dialogs': '半透明的卡片、菜单和对话框',
      'Blur': '模糊度', 'Opacity': '不透明度',
      'Soft Glass': '柔光玻璃', 'Mint Glass': '薄荷玻璃', 'Night Glass': '夜色玻璃',
      'Smooth (12px)': '圆润 (12px)',
      'Turn the glass effect on or off (Alt+G)': '开启或关闭玻璃效果 (Alt+G)',
      'Glass effect on': '已开启玻璃效果', 'Glass effect off': '已关闭玻璃效果'
    }
  };
  if (typeof I18N !== 'undefined') {
    Object.keys(TR).forEach(l => {
      if (!I18N[l]) return;
      Object.keys(TR[l]).forEach(k => { if (!I18N[l][k]) I18N[l][k] = TR[l][k]; });
    });
  }

  // ── State ──
  function glassState() {
    const th = (typeof currentTheme !== 'undefined' && currentTheme) || {};
    const g = Object.assign({}, DEFAULT_GLASS, th.glass || {});
    if (!th.glass) g.on = /^glass/.test(th.preset || '');
    g.blur = clamp(+g.blur || DEFAULT_GLASS.blur, 0, 40);
    g.op = clamp(+g.op || DEFAULT_GLASS.op, 20, 100);
    return g;
  }

  function isDark() {
    const m = /^#?([0-9a-f]{6})$/i.exec(getComputedStyle(root).getPropertyValue('--bg').trim());
    if (!m) return false;
    const n = parseInt(m[1], 16);
    return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 < 0.5;
  }

  const glassOn = () => root.getAttribute('data-ui') === 'glass';

  function applyGlass() {
    const g = glassState();
    root.setAttribute('data-ui', g.on ? 'glass' : 'classic');
    root.setAttribute('data-tone', isDark() ? 'dark' : 'light');
    root.style.setProperty('--gl-blur', g.blur + 'px');
    root.style.setProperty('--gl-op', g.op + '%');
    placePill(true);
  }
  window.applyGlass = applyGlass;

  // Charts take their colours when drawn: redraw an open dashboard once the
  // theme settles (debounced for the live colour pickers).
  let chartTimer = 0;
  function redrawCharts() {
    clearTimeout(chartTimer);
    chartTimer = setTimeout(() => {
      const dash = $('page-dash');
      if (dash && dash.classList.contains('active') && typeof renderDash === 'function') {
        try { renderDash(); } catch (e) { }
      }
    }, 250);
  }

  // Every theme change (presets, custom colours, load, cloud sync) passes
  // through applyTheme, so glass follows it.
  if (typeof window.applyTheme === 'function') {
    const baseApplyTheme = window.applyTheme;
    window.applyTheme = function () {
      const r = baseApplyTheme.apply(this, arguments);
      try { applyGlass(); } catch (e) { console.error('[glass]', e); }
      redrawCharts();
      return r;
    };
  }

  // ── Theme tab ──
  window.syncGlassForm = function () {
    const on = $('gl-on');
    if (!on) return;
    const g = glassState();
    on.checked = g.on;
    $('gl-blur').value = g.blur;
    $('gl-op').value = g.op;
    $('gl-blur-val').textContent = g.blur + 'px';
    $('gl-op-val').textContent = g.op + '%';
    on.closest('.gl-panel').classList.toggle('gl-off', !g.on);
  };

  // Applies at once; the Theme tab's Save keeps it, as with colours.
  window.glassFromForm = function () {
    if (typeof currentTheme === 'undefined') return;
    currentTheme.glass = { on: $('gl-on').checked, blur: +$('gl-blur').value, op: +$('gl-op').value };
    applyGlass();
    window.syncGlassForm();
  };

  // Settings-menu switch and Alt+G: applies and saves at once.
  window.toggleGlass = function () {
    if (typeof currentTheme === 'undefined') return;
    const g = glassState();
    g.on = !g.on;
    currentTheme.glass = g;
    applyGlass();
    window.syncGlassForm();
    if (typeof saveThemeSettings === 'function') saveThemeSettings();
    if (typeof toast === 'function') toast(g.on ? 'Glass effect on' : 'Glass effect off', 'success', 1800);
  };

  window.addEventListener('keydown', e => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyG') {
      e.preventDefault();
      window.toggleGlass();
    }
  });

  // ── Highlight behind the current page tab ──
  const nmain = document.querySelector('.nmain');
  let pill = null, pillFrame = 0;

  function placePill(instant) {
    if (!nmain) return;
    if (!pill) {
      pill = document.createElement('span');
      pill.className = 'gl-pill';
      pill.setAttribute('aria-hidden', 'true');
      nmain.insertBefore(pill, nmain.firstChild);
    }
    const active = nmain.querySelector('.nbtn.active');
    const show = glassOn() && !!active && active.offsetWidth > 0;
    nmain.classList.toggle('gl-has-pill', show);
    if (!show) return;
    if (instant) pill.style.transition = 'none';
    pill.style.width = active.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + active.offsetLeft + 'px)';
    if (instant) { void pill.offsetWidth; pill.style.transition = ''; }
  }

  function queuePill(instant) {
    if (pillFrame) return;
    pillFrame = requestAnimationFrame(() => { pillFrame = 0; placePill(instant); });
  }

  if (nmain) {
    new MutationObserver(() => queuePill(false))
      .observe(nmain, { subtree: true, attributes: true, attributeFilter: ['class'] });
    if (window.ResizeObserver) new ResizeObserver(() => queuePill(true)).observe(nmain);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => queuePill(true));
  }

  // glass-boot.js has already set data-ui and data-tone from the saved theme;
  // loadTheme() calls applyGlass() with the full theme once the page loads.
  placePill(true);
})();
