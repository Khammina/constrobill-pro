// ConstroBill Pro — page structure helpers.
// Export menu behaviour and the translations for the restructured labels.
// Loaded at the end of <body>.
(function () {
  // ── Export menu: one open at a time; closes on choice, outside click or Esc ──
  const closeAll = except => document.querySelectorAll('details.xmenu[open]').forEach(d => { if (d !== except) d.open = false; });

  document.addEventListener('toggle', e => {
    if (e.target.matches && e.target.matches('details.xmenu') && e.target.open) closeAll(e.target);
  }, true);

  document.addEventListener('click', e => {
    const menu = e.target.closest && e.target.closest('details.xmenu');
    if (!menu) { closeAll(); return; }
    if (e.target.closest('.xmenu-list button')) menu.open = false;
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('details.xmenu[open]');
    if (!open) return;
    open.open = false;
    open.querySelector('summary').focus();
    e.stopPropagation();
  }, true);

  // ── Translations (existing entries win) ──
  const TR = {
    lo: {
      'Outstanding': 'ຍັງຄ້າງຮັບ', 'Invoiced but not yet received': 'ອອກໃບເກັບເງິນແລ້ວ ແຕ່ຍັງບໍ່ໄດ້ຮັບເງິນ',
      'Contract Value (BOQ)': 'ມູນຄ່າສັນຍາ (BOQ)', 'Total Invoiced': 'ອອກໃບເກັບເງິນທັງໝົດ', 'Total Received': 'ໄດ້ຮັບທັງໝົດ',
      'Export': 'ສົ່ງອອກ', 'Excel spreadsheet': 'ໄຟລ໌ Excel', 'PDF document': 'ເອກະສານ PDF', 'JPEG image': 'ຮູບພາບ JPEG',
      'Not yet invoiced': 'ຍັງບໍ່ໄດ້ອອກໃບເກັບເງິນ', 'of contract value received': 'ຂອງມູນຄ່າສັນຍາໄດ້ຮັບແລ້ວ',
      'projects': 'ໂຄງການ', 'invoices': 'ໃບເກັບເງິນ', 'receipts': 'ໃບຮັບເງິນ', 'vs last month': 'ທຽບກັບເດືອນກ່ອນ',
      'This month': 'ເດືອນນີ້', 'Contract value split': 'ການແບ່ງມູນຄ່າສັນຍາ'
    },
    th: {
      'Outstanding': 'ค้างรับ', 'Invoiced but not yet received': 'ออกใบแจ้งหนี้แล้วแต่ยังไม่ได้รับเงิน',
      'Contract Value (BOQ)': 'มูลค่าสัญญา (BOQ)', 'Total Invoiced': 'ยอดออกใบแจ้งหนี้รวม', 'Total Received': 'ยอดรับรวม',
      'Export': 'ส่งออก', 'Excel spreadsheet': 'ไฟล์ Excel', 'PDF document': 'เอกสาร PDF', 'JPEG image': 'รูปภาพ JPEG',
      'Not yet invoiced': 'ยังไม่ได้ออกใบแจ้งหนี้', 'of contract value received': 'ของมูลค่าสัญญาได้รับแล้ว',
      'projects': 'โครงการ', 'invoices': 'ใบแจ้งหนี้', 'receipts': 'ใบเสร็จ', 'vs last month': 'เทียบกับเดือนที่แล้ว',
      'This month': 'เดือนนี้', 'Contract value split': 'การแบ่งมูลค่าสัญญา'
    },
    zh: {
      'Outstanding': '待收款', 'Invoiced but not yet received': '已开票但尚未收款',
      'Contract Value (BOQ)': '合同金额 (BOQ)', 'Total Invoiced': '开票总额', 'Total Received': '收款总额',
      'Export': '导出', 'Excel spreadsheet': 'Excel 表格', 'PDF document': 'PDF 文档', 'JPEG image': 'JPEG 图片',
      'Not yet invoiced': '尚未开票', 'of contract value received': '的合同金额已收款',
      'projects': '个项目', 'invoices': '张发票', 'receipts': '张收款单', 'vs last month': '较上月',
      'This month': '本月', 'Contract value split': '合同金额构成'
    }
  };
  if (typeof I18N !== 'undefined') {
    Object.keys(TR).forEach(l => {
      if (!I18N[l]) return;
      Object.keys(TR[l]).forEach(k => { if (!I18N[l][k]) I18N[l][k] = TR[l][k]; });
    });
  }
})();
