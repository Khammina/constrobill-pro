// ConstroBill Pro — bar chart style.
// Loaded right after Chart.js. Gives every dashboard bar chart one look:
// fixed series colours (css/charts.css), thin bars with rounded data ends,
// a hairline value grid, one tooltip listing every series at a position,
// value labels on ranked bars, a "No data yet" state and a table view.
(function () {
  if (typeof Chart === 'undefined') return;
  const root = document.documentElement;
  const css = v => getComputedStyle(root).getPropertyValue(v).trim();
  const tr = s => (typeof t === 'function' ? t(s) : s);

  // ── Colour helpers (canvas cannot read color-mix, so mix here) ──
  function rgb(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [n >> 16, n >> 8 & 255, n & 255];
  }
  function alpha(hex, a) {
    const c = rgb(hex);
    return c ? `rgba(${c[0]},${c[1]},${c[2]},${a})` : hex;
  }
  function mix(hex, withHex, w) {
    const a = rgb(hex), b = rgb(withHex);
    if (!a || !b) return hex;
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * w).toString(16).padStart(2, '0')).join('');
  }
  const dark = () => root.getAttribute('data-tone') === 'dark';

  function palette() {
    return {
      tx: css('--tx'), tx2: css('--tx2'), tx3: css('--tx3'),
      sf: css('--sf'), bd: css('--bd'),
      grid: alpha(css('--bd'), dark() ? .55 : .75),
      axis: css('--bd')
    };
  }

  // ── Money formats ──
  const curr = () => (typeof CURR !== 'undefined' ? CURR : 'USD');
  const sym = () => (typeof SYM !== 'undefined' && SYM[curr()]) || '';
  const money = v => (typeof fa === 'function' ? fa(v) : String(v));
  const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

  // axis ticks: clean numbers, compact from 10,000
  function moneyAxis(v) {
    const a = Math.abs(v);
    if (a >= 10000) return sym() + compact.format(v);
    return sym() + Number(v).toLocaleString('en-US', { maximumFractionDigits: a < 10 ? 2 : 0 });
  }
  // bar-end labels: one short number
  function moneyShort(v) {
    return Math.abs(v) >= 10000 ? sym() + compact.format(v) : money(v);
  }

  const count = v => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
  // value formats per chart: money (default) or plain counts
  const FORMATS = {
    money: { axis: moneyAxis, label: moneyShort, tip: money },
    count: { axis: v => (Number.isInteger(v) ? count(v) : ''), label: count, tip: count }
  };

  // ── Dataset: one series, one colour ──
  // key: 'boq' | 'invoiced' | 'received' (css/charts.css --series-*)
  function bar(key, label, data) {
    const col = css('--series-' + key) || css('--ac');
    return {
      label, data,
      seriesKey: key,
      backgroundColor: col,
      hoverBackgroundColor: mix(col, '#ffffff', .2),
      borderWidth: 0,
      borderRadius: 4,
      borderSkipped: 'start',   // square at the baseline, rounded at the data end
      maxBarThickness: 24,
      barPercentage: .86,       // leaves a gap between touching bars
      categoryPercentage: .72
    };
  }

  // ── Options ──
  function barOptions(o) {
    o = o || {};
    const c = palette();
    const horizontal = !!o.horizontal;
    const fmt = FORMATS[o.format] || FORMATS.money;
    const tick = { color: c.tx3, font: { size: 10.5 } };

    const valueAxis = {
      beginAtZero: true,
      grace: o.labels ? '20%' : 0,
      border: { display: false },
      grid: { color: c.grid, lineWidth: 1, drawTicks: false },
      ticks: Object.assign({}, tick, { padding: 8, maxTicksLimit: 5, precision: o.format === 'count' ? 0 : undefined, callback: v => fmt.axis(v) })
    };
    const categoryAxis = {
      grid: { display: false },
      border: { color: c.axis, width: 1 },
      ticks: Object.assign({}, tick, {
        padding: 6, maxRotation: 0, autoSkip: true,
        callback(v) {
          const s = String(this.getLabelForValue(v) ?? '');
          return s.length > 16 ? s.slice(0, 15) + '…' : s;
        }
      })
    };

    return {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: horizontal ? 'y' : 'x',
      interaction: { mode: 'index', intersect: false, axis: horizontal ? 'y' : 'x' },
      animation: { duration: 300 },
      layout: { padding: { top: 2, right: 4 } },
      scales: horizontal ? { x: valueAxis, y: categoryAxis } : { x: categoryAxis, y: valueAxis },
      plugins: {
        legend: o.legend === false ? { display: false } : {
          position: 'top', align: 'start',
          labels: {
            color: c.tx2, font: { size: 11.5 }, padding: 14,
            usePointStyle: true, pointStyle: 'rectRounded', boxWidth: 8, boxHeight: 8
          }
        },
        tooltip: {
          backgroundColor: c.sf,
          borderColor: c.bd,
          borderWidth: 1,
          cornerRadius: 8,
          padding: 10,
          caretSize: 5,
          titleColor: c.tx2,
          titleFont: { size: 11, weight: '500' },
          bodyColor: c.tx,
          bodyFont: { size: 12, weight: '600' },
          bodySpacing: 5,
          usePointStyle: true,
          boxWidth: 10,
          boxHeight: 3,
          callbacks: {
            // value first, series name after
            label: ctx => ` ${fmt.tip(ctx.raw)}   ${ctx.dataset.label}`,
            labelPointStyle: () => ({ pointStyle: 'line', rotation: 0 }),
            labelColor: ctx => ({ borderColor: ctx.dataset.backgroundColor, backgroundColor: ctx.dataset.backgroundColor, borderWidth: 3 })
          }
        },
        cbLabels: { enabled: !!o.labels, format: o.format || 'money' },
        cbLegendGap: { gap: o.legend === false ? 0 : 10 },
        cbEmpty: { text: tr('No data yet') },
        cbTable: { enabled: o.table !== false }
      }
    };
  }

  // ── Plugin: value at the bar end (ranked bars only) ──
  Chart.register({
    id: 'cbLabels',
    defaults: { enabled: false, format: 'money' },
    afterDatasetsDraw(chart, args, opts) {
      if (!opts.enabled) return;
      const { ctx, chartArea } = chart;
      const horizontal = chart.options.indexAxis === 'y';
      const c = palette();
      ctx.save();
      ctx.font = `600 11px ${css('--F') || 'sans-serif'}`;
      ctx.fillStyle = c.tx2;
      chart.data.datasets.forEach((ds, di) => {
        const meta = chart.getDatasetMeta(di);
        if (meta.hidden) return;
        meta.data.forEach((el, i) => {
          const v = Number(ds.data[i]);
          if (!v) return;   // a zero draws nothing
          const text = (FORMATS[opts.format] || FORMATS.money).label(v);
          const w = ctx.measureText(text).width;
          if (horizontal) {
            const x = el.x + 6;
            if (x + w > chartArea.right + 4) return;   // never clipped; tooltip and table keep it
            ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            ctx.fillText(text, x, el.y);
          } else {
            const y = el.y - 5;
            if (y - 11 < chartArea.top - 2) return;
            ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
            ctx.fillText(text, el.x, y);
          }
        });
      });
      ctx.restore();
    }
  });

  // ── Plugin: breathing room between the legend and the plot ──
  Chart.register({
    id: 'cbLegendGap',
    defaults: { gap: 0 },
    beforeInit(chart, args, opts) {
      const legend = chart.legend;
      if (!legend || !opts.gap) return;
      const fit = legend.fit;
      legend.fit = function () { fit.call(this); this.height += opts.gap; };
    }
  });

  // ── Plugin: "No data yet" when every value is zero ──
  Chart.register({
    id: 'cbEmpty',
    defaults: { text: '' },
    afterDraw(chart, args, opts) {
      if (!opts.text) return;
      const any = chart.data.datasets.some(ds => (ds.data || []).some(v => Number(v)));
      if (any) return;
      const { ctx, chartArea: a } = chart;
      const c = palette();
      ctx.save();
      ctx.font = `500 12px ${css('--F') || 'sans-serif'}`;
      ctx.fillStyle = c.tx3;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(opts.text, (a.left + a.right) / 2, (a.top + a.bottom) / 2);
      ctx.restore();
    }
  });

  // ── Plugin: table view (Table / Chart toggle in the card title) ──
  function buildTable(chart, box) {
    const labels = chart.data.labels || [];
    const sets = chart.data.datasets || [];
    const table = document.createElement('table');
    const thead = table.createTHead().insertRow();
    thead.appendChild(document.createElement('th'));
    sets.forEach(ds => {
      const th = document.createElement('th');
      const key = document.createElement('span');
      key.className = 'cb-key';
      key.style.background = ds.backgroundColor;
      th.append(key, document.createTextNode(ds.label || ''));
      thead.appendChild(th);
    });
    const body = table.createTBody();
    labels.forEach((lab, i) => {
      const row = body.insertRow();
      row.insertCell().textContent = lab;
      const fmt = FORMATS[(chart.options.plugins.cbLabels || {}).format] || FORMATS.money;
      sets.forEach(ds => { row.insertCell().textContent = fmt.tip(ds.data[i]); });
    });
    if (!labels.length) {
      const td = body.insertRow().insertCell();
      td.colSpan = sets.length + 1;
      td.textContent = tr('No data yet');
    }
    box.replaceChildren(table);
  }

  Chart.register({
    id: 'cbTable',
    defaults: { enabled: false },
    afterUpdate(chart, args, opts) {
      if (!opts.enabled) return;
      const canvas = chart.canvas;
      const card = canvas.closest('.card');
      const plot = canvas.parentElement;
      const title = card && card.querySelector('.ct');
      if (!card || !plot || !title) return;
      plot.classList.add('cb-plot');

      let box = card.querySelector('.cb-tbl');
      if (!box) {
        box = document.createElement('div');
        box.className = 'cb-tbl';
        box.setAttribute('role', 'region');
        box.tabIndex = 0;
        plot.after(box);
      }
      let btn = title.querySelector('.cb-tbl-btn');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cb-tbl-btn';
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = tr('Table');
        title.classList.add('cb-has-tbl');
        title.appendChild(btn);
        btn.addEventListener('click', () => {
          const on = !card.classList.contains('cb-show-tbl');
          card.classList.toggle('cb-show-tbl', on);
          btn.setAttribute('aria-pressed', String(on));
          btn.textContent = tr(on ? 'Chart' : 'Table');
          const live = Chart.getChart(card.querySelector('canvas'));
          if (on && live) buildTable(live, box);
        });
      }
      box.setAttribute('aria-label', title.firstChild ? title.firstChild.textContent.trim() : '');
      if (card.classList.contains('cb-show-tbl')) buildTable(chart, box);
    }
  });

  // ── Translations for the new labels (existing entries win) ──
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof I18N === 'undefined') return;
    const TR = {
      lo: {
        'Invoiced': 'ອອກໃບເກັບເງິນແລ້ວ', 'Received': 'ໄດ້ຮັບແລ້ວ', 'BOQ Value': 'ມູນຄ່າ BOQ',
        'Monthly Revenue (Receipts)': 'ລາຍຮັບປະຈຳເດືອນ (ໃບຮັບເງິນ)', 'Invoice Progress Overview': 'ພາບລວມຄວາມຄືບໜ້າໃບເກັບເງິນ',
        'BOQ vs Invoiced vs Received': 'BOQ ທຽບກັບ ອອກໃບເກັບເງິນ ແລະ ໄດ້ຮັບ',
        'Not Started': 'ຍັງບໍ່ເລີ່ມ', 'In Progress': 'ກຳລັງດຳເນີນ', 'Complete': 'ສຳເລັດ',
        'Table': 'ຕາຕະລາງ', 'Chart': 'ແຜນພູມ', 'No data yet': 'ຍັງບໍ່ມີຂໍ້ມູນ', 'Top Projects by Amount Received': 'ໂຄງການສູງສຸດຕາມຍອດທີ່ໄດ້ຮັບ' },
      th: {
        'Invoiced': 'ออกใบแจ้งหนี้แล้ว', 'Received': 'ได้รับแล้ว', 'BOQ Value': 'มูลค่า BOQ',
        'Monthly Revenue (Receipts)': 'รายรับรายเดือน (ใบเสร็จ)', 'Invoice Progress Overview': 'ภาพรวมความคืบหน้าใบแจ้งหนี้',
        'BOQ vs Invoiced vs Received': 'BOQ เทียบกับ ออกใบแจ้งหนี้ และ ได้รับ',
        'Not Started': 'ยังไม่เริ่ม', 'In Progress': 'กำลังดำเนินการ', 'Complete': 'เสร็จสิ้น',
        'Table': 'ตาราง', 'Chart': 'แผนภูมิ', 'No data yet': 'ยังไม่มีข้อมูล', 'Top Projects by Amount Received': 'โครงการสูงสุดตามยอดที่ได้รับ' },
      zh: {
        'Invoiced': '已开票', 'Received': '已收款', 'BOQ Value': '工程量清单金额',
        'Monthly Revenue (Receipts)': '月度收入（收款单）', 'Invoice Progress Overview': '发票进度概览',
        'BOQ vs Invoiced vs Received': '工程量清单 vs 已开票 vs 已收款',
        'Not Started': '未开始', 'In Progress': '进行中', 'Complete': '已完成',
        'Table': '表格', 'Chart': '图表', 'No data yet': '暂无数据', 'Top Projects by Amount Received': '按已收金额排名的项目' }
    };
    Object.keys(TR).forEach(l => {
      if (!I18N[l]) return;
      Object.keys(TR[l]).forEach(k => { if (!I18N[l][k]) I18N[l][k] = TR[l][k]; });
    });
  });

  window.CBChart = { bar, barOptions, money, moneyAxis };
})();
