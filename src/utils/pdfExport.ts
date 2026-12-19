import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ExpenseVoucher, PdfTemplateConfig } from '../types';

interface ExportPdfOptions {
  vouchers: ExpenseVoucher[];
  databaseName: string;
  filterInfo?: {
    searchTerm?: string;
    accountHead?: string;
    paymentMode?: string;
    dateRange?: string;
  };
  companyLogo?: string;
  templateConfig?: PdfTemplateConfig;
}

export function exportVouchersToPdf({ vouchers, databaseName, filterInfo, companyLogo, templateConfig }: ExportPdfOptions): boolean {
  if (!vouchers || vouchers.length === 0) {
    return false;
  }

  // Create A4 Landscape document for wide ledger view
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Color palette (Slate / Navy Financial theme)
  const primaryColor = [30, 41, 59] as const; // #1e293b
  const accentColor = [37, 99, 235] as const; // #2563eb
  const textDark = [15, 23, 42] as const; // #0f172a
  const textMuted = [100, 116, 139] as const; // #64748b

  // 1. Company / System Header
  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, pageWidth, 42, 'F');

  // Accent bottom strip
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 42, pageWidth, 3, 'F');

  let titleX = 40;
  if (companyLogo) {
    try {
      doc.addImage(companyLogo, 'PNG', 40, 6, 30, 30);
      titleX = 78;
    } catch {
      titleX = 40;
    }
  }

  // Title in header
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('TECHNOLOGY @ HR', titleX, 26);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text('FINANCIAL EXPENDITURE & DEBIT VOUCHERS LEDGER', pageWidth - 40, 26, { align: 'right' });

  // 2. Report Sub-Header & Metadata
  let currentY = 64;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(`Expense Vouchers Statement: ${databaseName}`, 40, currentY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  
  doc.text(`Generated On: ${dateStr} at ${timeStr} | Server Instance: Jahid\\SQLEXPRESS`, 40, currentY + 14);

  // Filter notes if active
  const activeFilters: string[] = [];
  if (filterInfo?.searchTerm) {
    activeFilters.push(`Search: "${filterInfo.searchTerm}"`);
  }
  if (filterInfo?.accountHead && filterInfo.accountHead !== 'ALL') {
    activeFilters.push(`Head: ${filterInfo.accountHead}`);
  }
  if (filterInfo?.paymentMode && filterInfo.paymentMode !== 'ALL') {
    activeFilters.push(`Mode: ${filterInfo.paymentMode}`);
  }
  if (filterInfo?.dateRange) {
    activeFilters.push(`Date Range: ${filterInfo.dateRange}`);
  }

  if (activeFilters.length > 0) {
    doc.setFontSize(8.5);
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text(`Active Filter Criteria: ${activeFilters.join('  •  ')}`, 40, currentY + 27);
    currentY += 14;
  }

  // Calculate totals
  const totalDebit = vouchers.reduce((sum, v) => sum + v.amount, 0);
  const cashTotal = vouchers
    .filter((v) => v.paymentMode === 'Cash')
    .reduce((sum, v) => sum + v.amount, 0);
  const bankTotal = vouchers
    .filter((v) => v.paymentMode !== 'Cash')
    .reduce((sum, v) => sum + v.amount, 0);

  // Metadata summary badges on right side
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Total Records: ${vouchers.length} Vouchers`, pageWidth - 40, 64, { align: 'right' });
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129); // emerald
  doc.text(`Grand Total: BDT ${totalDebit.toLocaleString('en-US')}`, pageWidth - 40, 78, { align: 'right' });

  // 3. AutoTable Data Preparation
  const baseHeaders = ['#', 'Voucher No', 'Date', 'Account Head', 'Category', 'Paid To (Payee)', 'Mode', 'Amount (BDT)'];
  if (templateConfig?.showReferenceNo) baseHeaders.push('Ref. No');
  if (templateConfig?.showRemarks) baseHeaders.push('Remarks');
  if (templateConfig?.showApprovedBy) baseHeaders.push('Approved By');
  const tableHeaders = [baseHeaders];

  const tableData = vouchers.map((v, index) => {
    const row = [
      (index + 1).toString(),
      v.voucherNo,
      v.date,
      v.accountHead,
      v.category,
      v.paidTo,
      v.paymentMode,
      v.amount.toLocaleString('en-US'),
    ];
    if (templateConfig?.showReferenceNo) row.push(v.referenceNo || '-');
    if (templateConfig?.showRemarks) row.push(v.remarks || '-');
    if (templateConfig?.showApprovedBy) row.push(v.approvedBy || 'Managing Director');
    return row;
  });

  const columnStyles: Record<number, any> = {
    0: { halign: 'center', cellWidth: 24 },
    1: { fontStyle: 'bold', textColor: [37, 99, 235], cellWidth: 64 },
    2: { cellWidth: 55 },
    3: { fontStyle: 'bold', cellWidth: 110 },
    4: { cellWidth: 85 },
    5: { cellWidth: 100 },
    6: { cellWidth: 65 },
    7: { halign: 'right', fontStyle: 'bold', textColor: [15, 23, 42], cellWidth: 70 },
  };

  let currentIndex = 8;
  if (templateConfig?.showReferenceNo) {
    columnStyles[currentIndex] = { cellWidth: 60 };
    currentIndex++;
  }
  if (templateConfig?.showRemarks) {
    columnStyles[currentIndex] = { cellWidth: 'auto' };
    currentIndex++;
  }
  if (templateConfig?.showApprovedBy) {
    columnStyles[currentIndex] = { cellWidth: 75 };
  }

  // Generate the professional table
  autoTable(doc, {
    startY: currentY + 32,
    head: tableHeaders,
    body: tableData,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 4.5,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.5,
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles,
    didDrawPage: (data) => {
      // Running Page Footer
      const str = `Page ${data.pageNumber} of ${doc.getNumberOfPages()}`;
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        'DevExpress XAF WinForms • Technology @ HR • Confidential Financial Ledger',
        40,
        pageHeight - 20
      );
      doc.text(str, pageWidth - 40, pageHeight - 20, { align: 'right' });
    },
  });

  // 4. Financial Summary & Signatures Section
  // @ts-expect-error - jspdf-autotable extends jsPDF instance with lastAutoTable
  const finalY = doc.lastAutoTable?.finalY || 400;

  // Check if we have enough room for totals and signature blocks (needs ~110pt)
  let signatureY = finalY + 20;
  if (signatureY + 90 > pageHeight) {
    doc.addPage();
    signatureY = 50;
  }

  // Summary box
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.rect(40, signatureY, pageWidth - 80, 28, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  
  doc.text(`Total Vouchers: ${vouchers.length}`, 55, signatureY + 18);
  doc.text(`Cash Disbursements: BDT ${cashTotal.toLocaleString('en-US')}`, 200, signatureY + 18);
  doc.text(`Bank & Electronic: BDT ${bankTotal.toLocaleString('en-US')}`, 390, signatureY + 18);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(37, 99, 235);
  doc.text(`NET GRAND TOTAL: BDT ${totalDebit.toLocaleString('en-US')}`, pageWidth - 55, signatureY + 18, { align: 'right' });

  // Signatory Block
  const sigY = signatureY + 68;
  const colWidth = (pageWidth - 80) / 4;

  const signatures = [
    'Prepared By (Accountant)',
    'Verified By (Audit)',
    'Accounts Officer',
    'Authorized Signatory',
  ];

  signatures.forEach((title, idx) => {
    const startX = 40 + idx * colWidth + 10;
    const endX = startX + colWidth - 20;

    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.75);
    doc.line(startX, sigY, endX, sigY);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(title, (startX + endX) / 2, sigY + 12, { align: 'center' });
  });

  // Save the PDF file directly to client
  const filename = `Expense_Vouchers_${databaseName.replace(/\s+/g, '_')}_${now.toISOString().split('T')[0]}.pdf`;
  doc.save(filename);

  return true;
}

// Convert amount to words helper (Bangladeshi / Indian number formatting)
export function numberToWords(amount: number): string {
  if (!amount || isNaN(amount)) return 'Zero Taka Only';
  const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convertChunk(num: number): string {
    let str = '';
    if (num >= 100) {
      str += units[Math.floor(num / 100)] + ' Hundred ';
      num %= 100;
    }
    if (num >= 20) {
      str += tens[Math.floor(num / 20)] + ' ';
      num %= 20;
    }
    if (num > 0) {
      str += units[num] + ' ';
    }
    return str.trim();
  }

  const num = Math.floor(amount);
  if (num === 0) return 'Zero Taka Only';

  let result = '';
  const crore = Math.floor(num / 10000000);
  let rem = num % 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;

  if (crore > 0) result += convertChunk(crore) + ' Crore ';
  if (lakh > 0) result += convertChunk(lakh) + ' Lakh ';
  if (thousand > 0) result += convertChunk(thousand) + ' Thousand ';
  if (rem > 0) result += convertChunk(rem) + ' ';

  return result.trim() + ' Taka Only';
}

// Render a single voucher onto a jsPDF document page
function renderSingleVoucherPage(
  doc: jsPDF,
  voucher: ExpenseVoucher,
  companyName: string,
  companyLogo?: string,
  config?: PdfTemplateConfig
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Top header banner
  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, pageWidth, 54, 'F');
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 54, pageWidth, 3, 'F');

  let titleX = 40;
  if (companyLogo) {
    try {
      doc.addImage(companyLogo, 'PNG', 40, 10, 34, 34);
      titleX = 84;
    } catch {
      titleX = 40;
    }
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(companyName?.toUpperCase() || 'TECHNOLOGY @ HR', titleX, 32);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text('CORPORATE & FACTORY EXPENSE DISBURSEMENT VOUCHER', pageWidth - 40, 32, { align: 'right' });

  // Voucher Title Box
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(pageWidth / 2 - 90, 72, 180, 26, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  doc.text('DEBIT / EXPENSE VOUCHER', pageWidth / 2, 88, { align: 'center' });

  // Metadata block
  const metaY = 120;
  doc.setFontSize(9);
  
  // Left col
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('Voucher No:', 40, metaY);
  doc.setTextColor(37, 99, 235);
  doc.text(voucher.voucherNo, 120, metaY);

  doc.setTextColor(100, 116, 139);
  doc.text('Database / Unit:', 40, metaY + 18);
  doc.setTextColor(15, 23, 42);
  doc.text(voucher.databaseName || companyName, 120, metaY + 18);

  doc.setTextColor(100, 116, 139);
  doc.text('Payment Channel:', 40, metaY + 36);
  doc.setTextColor(15, 23, 42);
  doc.text(voucher.paymentMode, 120, metaY + 36);

  // Right col
  doc.setTextColor(100, 116, 139);
  doc.text('Voucher Date:', pageWidth - 200, metaY);
  doc.setTextColor(15, 23, 42);
  doc.text(voucher.date, pageWidth - 110, metaY);

  if (voucher.referenceNo) {
    doc.setTextColor(100, 116, 139);
    doc.text('Ref / Cheque No:', pageWidth - 200, metaY + 18);
    doc.setTextColor(15, 23, 42);
    doc.text(voucher.referenceNo, pageWidth - 110, metaY + 18);
  }

  doc.setTextColor(100, 116, 139);
  doc.text('Approval Status:', pageWidth - 200, metaY + 36);
  doc.setTextColor(16, 185, 129);
  doc.text('APPROVED', pageWidth - 110, metaY + 36);

  // Table
  autoTable(doc, {
    startY: metaY + 54,
    head: [['SL', 'Account Head & Narration', 'Payee / Paid To', 'Amount (BDT)']],
    body: [
      [
        '01',
        `${voucher.accountHead}\n\nClassification: ${voucher.category}${config?.showRemarks !== false ? `\nRemarks: ${voucher.remarks || 'None'}` : ''}`,
        voucher.paidTo,
        `BDT ${voucher.amount.toLocaleString('en-US')}.00`
      ]
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 8,
      lineColor: [203, 213, 225],
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 35, halign: 'center' },
      1: { cellWidth: 260 },
      2: { cellWidth: 120 },
      3: { halign: 'right', fontStyle: 'bold' },
    },
  });

  // @ts-expect-error - autotable extends doc
  const tableBottomY = doc.lastAutoTable?.finalY || 320;

  // In Words Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(40, tableBottomY + 14, pageWidth - 80, 28, 3, 3, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Amount in Words:', 52, tableBottomY + 31);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(numberToWords(voucher.amount), 145, tableBottomY + 31);

  // Signatures
  const sigY = tableBottomY + 110;
  const allSigs = [
    'Prepared By',
    'Checked By',
    config?.showApprovedBy !== false ? 'Accounts Officer' : '',
    'Received By (Payee)'
  ];
  const sigs = allSigs.filter(s => !!s);
  const colWidth = (pageWidth - 80) / sigs.length;

  sigs.forEach((title, idx) => {
    const startX = 40 + idx * colWidth + 10;
    const endX = startX + colWidth - 20;

    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.75);
    doc.line(startX, sigY, endX, sigY);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(title, (startX + endX) / 2, sigY + 12, { align: 'center' });
  });

  // Running Footer
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Technology @ HR Software • System Generated Debit Voucher',
    40,
    pageHeight - 20
  );
  doc.text(
    `Voucher Ref: ${voucher.voucherNo}`,
    pageWidth - 40,
    pageHeight - 20,
    { align: 'right' }
  );
}

export function exportSingleVoucherToPdf(
  voucher: ExpenseVoucher,
  companyName: string,
  companyLogo?: string,
  config?: PdfTemplateConfig
): boolean {
  if (!voucher) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  renderSingleVoucherPage(doc, voucher, companyName, companyLogo, config);

  doc.save(`Debit_Voucher_${voucher.voucherNo}.pdf`);
  return true;
}

export function exportBatchVouchersToPdf(
  vouchers: ExpenseVoucher[],
  companyName: string,
  companyLogo?: string,
  config?: PdfTemplateConfig
): boolean {
  if (!vouchers || vouchers.length === 0) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  vouchers.forEach((voucher, idx) => {
    if (idx > 0) {
      doc.addPage('a4', 'portrait');
    }
    renderSingleVoucherPage(doc, voucher, companyName, companyLogo, config);
  });

  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  doc.save(`Debit_Vouchers_Batch_${vouchers.length}_Items_${dateStr}.pdf`);
  return true;
}
