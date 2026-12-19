import React, { useRef, useState } from 'react';
import { 
  Printer, 
  Download, 
  ArrowLeft, 
  FileText, 
  Check, 
  Settings2, 
  Eye, 
  Building2,
  Calendar,
  Layers,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { SalarySheetEntry, CompanyProfile } from '../types';
import { formatTaka, toBengaliDigits, numberToWordsInTaka } from '../utils/numberToWordsBangla';
import { triggerSalarySheetPrintPreview } from '../utils/salaryPrintPreview';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface MatchingSalarySheetPrintProps {
  salaryEntries: SalarySheetEntry[];
  companyProfile: CompanyProfile;
  selectedMonth: string; // e.g. "2026-09"
  onBack?: () => void;
  onSelectEmployeePayslip?: (entry: SalarySheetEntry) => void;
}

export const MatchingSalarySheetPrint: React.FC<MatchingSalarySheetPrintProps> = ({
  salaryEntries,
  companyProfile,
  selectedMonth,
  onBack,
  onSelectEmployeePayslip,
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [language, setLanguage] = useState<'both' | 'bn' | 'en'>('both');
  const [paperOrientation, setPaperOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [paperSize, setPaperSize] = useState<'A4' | 'Letter'>('A4');
  const [showSignatures, setShowSignatures] = useState(true);
  const [previewPrintFooter, setPreviewPrintFooter] = useState(false);
  const [sheetNote, setSheetNote] = useState(
    'Payment disbursed as per approved overtime, daily muster roll, and advance adjustment ledger.'
  );

  // Month formatting supporting both "2026-09" and "June 2026"
  let monthNameEn = selectedMonth;
  let monthNameBn = selectedMonth;

  if (selectedMonth.includes('-')) {
    const [yearStr, monthStr] = selectedMonth.split('-');
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const banglaMonthNames = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];
    const monthIndex = parseInt(monthStr, 10) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
      monthNameEn = `${monthNames[monthIndex]} ${yearStr}`;
      monthNameBn = `${banglaMonthNames[monthIndex]} ${toBengaliDigits(yearStr)}`;
    }
  }

  // Summary Totals
  const totals = salaryEntries.reduce(
    (acc, curr) => ({
      basic: acc.basic + (curr.basicSalary || 0),
      allowance: acc.allowance + (curr.totalAllowance || 0),
      overtimeHours: acc.overtimeHours + (curr.overtimeHours || 0),
      overtimeAmount: acc.overtimeAmount + (curr.overtimeAmount || 0),
      bonus: acc.bonus + (curr.bonusAmount || 0),
      gross: acc.gross + (curr.grossPayable || 0),
      advance: acc.advance + (curr.advanceDeduction || 0),
      absentDeduction: acc.absentDeduction + (curr.absentDeduction || 0),
      otherDeductions: acc.otherDeductions + (curr.otherDeductions || 0),
      totalDeductions: acc.totalDeductions + (curr.totalDeductions || 0),
      netPayable: acc.netPayable + (curr.netPayable || 0),
    }),
    {
      basic: 0,
      allowance: 0,
      overtimeHours: 0,
      overtimeAmount: 0,
      bonus: 0,
      gross: 0,
      advance: 0,
      absentDeduction: 0,
      otherDeductions: 0,
      totalDeductions: 0,
      netPayable: 0,
    }
  );

  const handlePrintPreview = () => {
    triggerSalarySheetPrintPreview({
      month: monthNameEn,
      companyName: companyProfile.name,
      paperSize,
      orientation: paperOrientation,
      showLegalFooter: true,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({
      orientation: paperOrientation === 'landscape' ? 'l' : 'p',
      unit: 'mm',
      format: paperSize === 'Letter' ? 'letter' : 'a4',
    });

    // Header
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text(companyProfile.name.toUpperCase(), doc.internal.pageSize.getWidth() / 2, 14, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(companyProfile.bengaliName, doc.internal.pageSize.getWidth() / 2, 20, { align: 'center' });
    doc.setFontSize(8);
    doc.text(`${companyProfile.address} | Phone: ${companyProfile.phone}`, doc.internal.pageSize.getWidth() / 2, 25, { align: 'center' });

    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(`SALARY & OVERTIME SHEET - ${monthNameEn.toUpperCase()}`, doc.internal.pageSize.getWidth() / 2, 32, { align: 'center' });

    // Table
    const tableData = salaryEntries.map((row, idx) => [
      (idx + 1).toString(),
      row.empCode,
      row.employeeName,
      row.designation.split('(')[0].trim(),
      formatTaka(row.basicSalary),
      formatTaka(row.totalAllowance),
      `${row.dutyDays}/${row.workingDaysInMonth}`,
      `${row.overtimeHours} hrs\n(৳${formatTaka(row.overtimeAmount)})`,
      formatTaka(row.grossPayable),
      formatTaka(row.advanceDeduction),
      formatTaka(row.absentDeduction + row.otherDeductions),
      formatTaka(row.netPayable),
      row.paymentMode,
      '', // Signature placeholder
    ]);

    autoTable(doc, {
      startY: 36,
      head: [[
        'SL',
        'ID',
        'Employee Name',
        'Designation',
        'Basic (Tk)',
        'Allow (Tk)',
        'Days',
        'O/T',
        'Gross (Tk)',
        'Adv (Tk)',
        'Ded (Tk)',
        'Net Pay (Tk)',
        'Mode',
        'Signature',
      ]],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: 255,
        fontSize: 7.5,
        halign: 'center',
        fontStyle: 'bold',
      },
      styles: {
        fontSize: 7,
        cellPadding: 1.8,
        valign: 'middle',
      },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center' },
        1: { cellWidth: 14, halign: 'center' },
        2: { cellWidth: 32 },
        3: { cellWidth: 30 },
        4: { halign: 'right' },
        5: { halign: 'right' },
        6: { halign: 'center', cellWidth: 14 },
        7: { halign: 'right' },
        8: { halign: 'right', fontStyle: 'bold' },
        9: { halign: 'right', textColor: [180, 40, 40] },
        10: { halign: 'right' },
        11: { halign: 'right', fontStyle: 'bold', textColor: [16, 120, 60] },
        12: { halign: 'center', cellWidth: 15 },
        13: { cellWidth: 20 },
      },
      foot: [[
        'Total',
        '',
        `${salaryEntries.length} Staff`,
        '',
        formatTaka(totals.basic),
        formatTaka(totals.allowance),
        '',
        `${totals.overtimeHours}h\n৳${formatTaka(totals.overtimeAmount)}`,
        formatTaka(totals.gross),
        formatTaka(totals.advance),
        formatTaka(totals.absentDeduction + totals.otherDeductions),
        formatTaka(totals.netPayable),
        '',
        '',
      ]],
      footStyles: {
        fillColor: [241, 245, 249],
        textColor: [15, 23, 42],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 8;

    // Amount in Words
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(`Total Amount in Words: ${numberToWordsInTaka(totals.netPayable)}`, 14, finalY);

    // Signatures
    if (finalY + 25 < doc.internal.pageSize.getHeight()) {
      const sigY = finalY + 20;
      doc.setFontSize(7.5);
      doc.text('__________________', 25, sigY);
      doc.text('Prepared By (Accounts)', 22, sigY + 4);

      doc.text('__________________', 85, sigY);
      doc.text('Checked By (Accountant)', 80, sigY + 4);

      doc.text('__________________', 150, sigY);
      doc.text('Factory In-Charge', 150, sigY + 4);

      doc.text('__________________', 220, sigY);
      doc.text('Proprietor / MD Approval', 215, sigY + 4);
    }

    const cleanPdfCompany = (companyProfile.name || 'Payroll').replace(/[^a-zA-Z0-9]/g, '_');
    doc.save(`${cleanPdfCompany}_SalarySheet_${selectedMonth}.pdf`);
  };

  const handleDownloadCsv = () => {
    const headers = [
      'SL',
      'Employee Code',
      'Employee Name',
      'Designation',
      'Department',
      'Month',
      'Basic Salary (BDT)',
      'Total Allowance (BDT)',
      'Duty Days',
      'Working Days',
      'Overtime Hours',
      'Overtime Amount (BDT)',
      'Gross Payable (BDT)',
      'Advance Deduction (BDT)',
      'Absent/Other Deductions (BDT)',
      'Total Deductions (BDT)',
      'Net Payable (BDT)',
      'Payment Mode',
      'Status'
    ];

    const escapeCSV = (val: string | number | undefined | null) => {
      if (val === undefined || val === null) return '""';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return `"${str}"`;
    };

    const rows = salaryEntries.map((row, idx) => [
      idx + 1,
      row.empCode || '',
      row.employeeName || '',
      row.designation || '',
      row.department || '',
      selectedMonth,
      row.basicSalary || 0,
      row.totalAllowance || 0,
      row.dutyDays || 0,
      row.workingDaysInMonth || 30,
      row.overtimeHours || 0,
      row.overtimeAmount || 0,
      row.grossPayable || 0,
      row.advanceDeduction || 0,
      (row.absentDeduction || 0) + (row.otherDeductions || 0),
      row.totalDeductions || 0,
      row.netPayable || 0,
      row.paymentMode || 'Cash',
      row.paymentStatus || 'Paid'
    ]);

    const totalRow = [
      'TOTAL',
      '',
      `${salaryEntries.length} Staff`,
      '',
      '',
      selectedMonth,
      totals.basic,
      totals.allowance,
      salaryEntries.reduce((s, r) => s + (r.dutyDays || 0), 0),
      '',
      totals.overtimeHours,
      totals.overtimeAmount,
      totals.gross,
      totals.advance,
      totals.absentDeduction + totals.otherDeductions,
      totals.totalDeductions,
      totals.netPayable,
      '',
      ''
    ];

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map((r) => r.map(escapeCSV).join(',')),
      totalRow.map(escapeCSV).join(','),
    ].join('\r\n');

    const cleanCompany = (companyProfile.name || 'Payroll').replace(/[^a-zA-Z0-9]/g, '_');
    const cleanMonth = (selectedMonth || 'Month').replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `${cleanCompany}_Salary_Sheet_${cleanMonth}.csv`;

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto">
      {/* Top Toolbar (Hidden during print) */}
      <div className="print:hidden bg-slate-900 border-b border-slate-800 p-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded border border-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Management</span>
            </button>
          )}
          <div className="h-5 w-[1px] bg-slate-700 mx-1 hidden sm:block" />
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
                Custom Print-Styled Salary Sheet
                <span className="bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0.5 rounded font-mono border border-amber-500/30">
                  {selectedMonth}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Official payroll format for {companyProfile.name}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          {/* Language Selector */}
          <div className="flex items-center bg-slate-800 rounded border border-slate-700 p-0.5">
            <button
              onClick={() => setLanguage('both')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                language === 'both' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              Dual (বাংলা/EN)
            </button>
            <button
              onClick={() => setLanguage('bn')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                language === 'bn' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              বাংলা
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                language === 'en' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              English
            </button>
          </div>

          {/* Paper Size Data-Attribute Toggle Feature */}
          <div 
            className="flex items-center bg-slate-800 rounded border border-slate-700 p-0.5"
            data-paper-toggle={paperSize}
            data-selected-size={paperSize}
            title="Toggle Paper Size between A4 and Letter"
          >
            <button
              type="button"
              onClick={() => setPaperSize('A4')}
              data-size-option="A4"
              data-active={paperSize === 'A4'}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                paperSize === 'A4' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
              title="A4 Standard Page (297 x 210 mm) - Bangladesh & International Standard"
            >
              A4
            </button>
            <button
              type="button"
              onClick={() => setPaperSize('Letter')}
              data-size-option="Letter"
              data-active={paperSize === 'Letter'}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                paperSize === 'Letter' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
              title="US Letter Page (8.5 x 11 in) - Auto adjusts CSS classes & table layout to prevent clipping"
            >
              Letter
            </button>
          </div>

          {/* Orientation Selector */}
          <div className="flex items-center bg-slate-800 rounded border border-slate-700 p-0.5">
            <button
              onClick={() => setPaperOrientation('landscape')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                paperOrientation === 'landscape' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              Landscape
            </button>
            <button
              onClick={() => setPaperOrientation('portrait')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                paperOrientation === 'portrait' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              Portrait
            </button>
          </div>

          {/* Print Preview Button (#printable-voucher isolated preview) */}
          <button
            type="button"
            onClick={handlePrintPreview}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded shadow transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            title="Open Print Preview Window displaying only #printable-voucher"
          >
            <Eye className="w-4 h-4" />
            <span>Print Preview</span>
          </button>

          {/* Direct Print Button */}
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded shadow transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            title="Open browser print dialog (Ctrl+P)"
          >
            <Printer className="w-4 h-4" />
            <span>Print Sheet (Ctrl+P)</span>
          </button>

          {/* PDF Download Button */}
          <button
            onClick={handleDownloadPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded shadow transition-all active:scale-95 cursor-pointer"
            title="Download formatted PDF salary sheet"
          >
            <Download className="w-4 h-4" />
            <span>Save PDF</span>
          </button>

          {/* CSV Download Button */}
          <button
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-medium rounded shadow transition-all active:scale-95 cursor-pointer"
            title="Export to CSV for payroll management"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          {/* Warranty Terms Preview Toggle */}
          <button
            type="button"
            onClick={() => setPreviewPrintFooter(!previewPrintFooter)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-all cursor-pointer border ${
              previewPrintFooter
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold'
                : 'bg-slate-800 text-slate-300 hover:text-white border-slate-700'
            }`}
            title="Preview the print-only legal warranty terms on screen (automatically prints at the bottom of every page)"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Legal Warranty {previewPrintFooter ? '(Previewing)' : ''}</span>
          </button>
        </div>
      </div>

      {/* Print-specific style overrides ensuring crisp borders, repeating headers, and auto A4/Letter scaling */}
      <style>{`
        @media print {
          @page {
            size: ${paperSize === 'Letter' ? (paperOrientation === 'landscape' ? 'Letter landscape' : 'Letter portrait') : (paperOrientation === 'landscape' ? 'A4 landscape' : 'A4 portrait')};
            margin: ${paperSize === 'Letter' ? '5mm 5mm 16mm 5mm' : '6mm 6mm 17mm 6mm'};
          }
          html, body, #root, #root > div {
            background: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            overflow: visible !important;
          }
          body * {
            visibility: hidden;
          }
          #printable-voucher,
          #printable-voucher * {
            visibility: visible;
            box-sizing: border-box !important;
          }
          /* Flexbox transformation for #printable-voucher: Positioned at top of Page 1 and horizontally centered */
          #printable-voucher {
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: flex-start !important;
            position: absolute !important;
            left: 0 !important;
            right: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            min-width: 100% !important;
            margin: 0 auto !important;
            padding: 4mm 6mm 16mm 6mm !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            overflow: visible !important;
            font-variant-numeric: tabular-nums !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Child centering to avoid left-aligned clipping across A4 and Letter pages */
          #printable-voucher > * {
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
            align-self: center !important;
          }

          /* Prevent table clipping or horizontal scrollbars in print */
          #printable-voucher div,
          #printable-voucher .overflow-x-auto {
            overflow: visible !important;
            max-width: 100% !important;
            margin-left: auto !important;
            margin-right: auto !important;
          }

          /* Table base styling with solid borders */
          #printable-voucher table {
            width: 100% !important;
            max-width: 100% !important;
            table-layout: auto !important;
            border-collapse: collapse !important;
            border: 1.5px solid #1e293b !important;
            box-sizing: border-box !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          #printable-voucher th,
          #printable-voucher td {
            border: 1px solid #475569 !important;
            padding: 3px 4px !important;
            font-size: 8.2px !important;
            line-height: 1.2 !important;
            word-break: break-word !important;
            box-sizing: border-box !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Repeat thead cleanly on every printed page */
          #printable-voucher thead {
            display: table-header-group !important;
          }
          #printable-voucher thead tr,
          #printable-voucher thead th {
            background-color: #e2e8f0 !important;
            color: #0f172a !important;
            font-weight: 800 !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Prevent table rows from breaking awkwardly */
          #printable-voucher tbody tr {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          /* Footer summary group */
          #printable-voucher tfoot {
            display: table-footer-group !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          #printable-voucher tfoot tr,
          #printable-voucher tfoot td {
            background-color: #cbd5e1 !important;
            font-weight: 800 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Signature blocks */
          #printable-voucher .signature-section,
          #printable-voucher [data-signatures-footer="true"] {
            display: grid !important;
            grid-template-columns: repeat(4, 1fr) !important;
            gap: 14px !important;
            text-align: center !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            margin-top: 20px !important;
            padding-top: 12px !important;
            border-top: 1.5px solid #475569 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #printable-voucher .sig-line {
            border-bottom: 1.5px dashed #475569 !important;
            height: 34px !important;
            margin-bottom: 4px !important;
          }

          /* =========================================================================
             AUTOMATIC MEDIA QUERY RULES: A4 VS LETTER PRINT PAGE SIZES
             ========================================================================= */

          /* 
           * A4 Landscape:
           * Width 297mm (11.69in / ~1122.5px), aspect-ratio ~1.414.
           * Provides sufficient room for standard 8.5px font and 3.5px/5px padding.
           */
          @media (min-width: 286mm) and (orientation: landscape), 
                 (min-aspect-ratio: 136/100) and (orientation: landscape) {
            #printable-voucher {
              padding: 6mm 8mm 16mm 8mm !important;
            }
            #printable-voucher table {
              width: 100% !important;
              max-width: 100% !important;
              font-size: 8.5px !important;
              table-layout: auto !important;
            }
            #printable-voucher th,
            #printable-voucher td {
              padding: 3px 5px !important;
              font-size: 8.5px !important;
              line-height: 1.25 !important;
            }
            #printable-voucher th {
              font-size: 8.5px !important;
              padding: 3.5px 5px !important;
            }
            #printable-voucher .text-\[11px\],
            #printable-voucher .text-\[10px\] {
              font-size: 9px !important;
            }
            #printable-voucher .text-\[9px\] {
              font-size: 7.5px !important;
            }
            #printable-voucher .text-\[8px\],
            #printable-voucher .text-\[8\.5px\] {
              font-size: 7px !important;
            }
            #printable-voucher .signature-section,
            #printable-voucher [data-signatures-footer="true"] {
              margin-top: 22px !important;
              padding-top: 12px !important;
              gap: 16px !important;
            }
            #printable-voucher .sig-line {
              height: 36px !important;
            }
          }

          /* 
           * Letter Landscape:
           * Width 279.4mm (11.0in / ~1056px), aspect-ratio ~1.294.
           * Narrower than A4 by 17.6mm (~66.5px).
           * Automatically scales down table font sizes and cell padding so
           * the entire 14-column salary sheet fits perfectly without clipping or scrollbars.
           */
          @media (max-width: 285mm) and (orientation: landscape),
                 (max-width: 11.05in) and (orientation: landscape),
                 (max-aspect-ratio: 135/100) and (orientation: landscape) {
            #printable-voucher {
              padding: 4mm 5mm 15mm 5mm !important;
            }
            #printable-voucher table {
              width: 100% !important;
              max-width: 100% !important;
              font-size: 7.2px !important;
              table-layout: auto !important;
            }
            #printable-voucher th,
            #printable-voucher td {
              padding: 2px 2.5px !important;
              font-size: 7.2px !important;
              line-height: 1.15 !important;
              letter-spacing: -0.15px !important;
            }
            #printable-voucher th {
              font-size: 7.2px !important;
              padding: 2.5px 2px !important;
            }
            #printable-voucher .text-\[11px\],
            #printable-voucher .text-\[10px\] {
              font-size: 7.5px !important;
            }
            #printable-voucher .text-\[9px\] {
              font-size: 6.2px !important;
            }
            #printable-voucher .text-\[8px\],
            #printable-voucher .text-\[8\.5px\] {
              font-size: 5.8px !important;
            }
            #printable-voucher .signature-section,
            #printable-voucher [data-signatures-footer="true"] {
              margin-top: 14px !important;
              padding-top: 8px !important;
              gap: 10px !important;
            }
            #printable-voucher .sig-line {
              height: 28px !important;
            }
          }

          /* 
           * Portrait Media Query Rules (A4 Portrait ~210mm vs Letter Portrait ~215.9mm)
           */
          @media (orientation: portrait) {
            #printable-voucher {
              padding: 3mm 4mm !important;
            }
            #printable-voucher table {
              width: 100% !important;
              max-width: 100% !important;
              font-size: 6.5px !important;
              table-layout: auto !important;
            }
            #printable-voucher th,
            #printable-voucher td {
              padding: 1.5px 2px !important;
              font-size: 6.5px !important;
              line-height: 1.1 !important;
              letter-spacing: -0.2px !important;
            }
            #printable-voucher th {
              font-size: 6.5px !important;
            }
            #printable-voucher .text-\[11px\],
            #printable-voucher .text-\[10px\] {
              font-size: 6.8px !important;
            }
            #printable-voucher .text-\[9px\],
            #printable-voucher .text-\[8\.5px\] {
              font-size: 5.5px !important;
            }
            #printable-voucher .signature-section,
            #printable-voucher [data-signatures-footer="true"] {
              margin-top: 12px !important;
              padding-top: 6px !important;
              gap: 8px !important;
            }
            #printable-voucher .sig-line {
              height: 22px !important;
            }
          }

          /* A4 Portrait: ~210mm width (narrower than Letter portrait 215.9mm) */
          @media (orientation: portrait) and (max-width: 212mm),
                 (orientation: portrait) and (max-aspect-ratio: 74/100) {
            #printable-voucher table {
              font-size: 6px !important;
            }
            #printable-voucher th,
            #printable-voucher td {
              padding: 1px 1.5px !important;
              font-size: 6px !important;
              letter-spacing: -0.25px !important;
            }
          }

          /* Explicit Attribute & Class Overrides when toggled in parent component */
          #printable-voucher.paper-size-letter table,
          #printable-voucher.voucher-size-letter table,
          #printable-voucher[data-paper-size="Letter"] table,
          #printable-voucher[data-paper-size="letter"] table,
          #printable-voucher[data-size="Letter"] table,
          [data-paper-size="Letter"] #printable-voucher table,
          [data-size="Letter"] #printable-voucher table {
            font-size: 7.2px !important;
          }
          #printable-voucher.paper-size-letter th,
          #printable-voucher.paper-size-letter td,
          #printable-voucher.voucher-size-letter th,
          #printable-voucher.voucher-size-letter td,
          #printable-voucher[data-paper-size="Letter"] th,
          #printable-voucher[data-paper-size="Letter"] td,
          #printable-voucher[data-paper-size="letter"] th,
          #printable-voucher[data-paper-size="letter"] td,
          #printable-voucher[data-size="Letter"] th,
          #printable-voucher[data-size="Letter"] td,
          [data-paper-size="Letter"] #printable-voucher th,
          [data-paper-size="Letter"] #printable-voucher td {
            padding: 2px 2.5px !important;
            font-size: 7.2px !important;
          }
          #printable-voucher.paper-size-a4 table,
          #printable-voucher.voucher-size-a4 table,
          #printable-voucher[data-paper-size="A4"] table,
          #printable-voucher[data-paper-size="a4"] table,
          #printable-voucher[data-size="A4"] table,
          [data-paper-size="A4"] #printable-voucher table,
          [data-size="A4"] #printable-voucher table {
            font-size: 8.5px !important;
          }
          #printable-voucher.paper-size-a4 th,
          #printable-voucher.paper-size-a4 td,
          #printable-voucher.voucher-size-a4 th,
          #printable-voucher.voucher-size-a4 td,
          #printable-voucher[data-paper-size="A4"] th,
          #printable-voucher[data-paper-size="A4"] td,
          #printable-voucher[data-paper-size="a4"] th,
          #printable-voucher[data-paper-size="a4"] td,
          #printable-voucher[data-size="A4"] th,
          #printable-voucher[data-size="A4"] td,
          [data-paper-size="A4"] #printable-voucher th,
          [data-paper-size="A4"] #printable-voucher td {
            padding: 3px 5px !important;
            font-size: 8.5px !important;
          }

          /* Print-only Legal Warranty & Business Branding Footer Disclaimer at bottom of every page */
          #printable-voucher .print-only-footer-disclaimer,
          #printable-voucher [data-print-footer="true"] {
            display: block !important;
            visibility: visible !important;
            position: fixed !important;
            bottom: 0 !important;
            left: 0 !important;
            right: 0 !important;
            width: 100% !important;
            background-color: #ffffff !important;
            color: #1e293b !important;
            border-top: 1.5px solid #334155 !important;
            padding: 2.5mm 6mm 1.5mm 6mm !important;
            box-sizing: border-box !important;
            z-index: 99999 !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Sheet Print Container with parent data-attribute */}
      <div 
        className="flex-1 p-4 lg:p-8 flex justify-center bg-slate-900/60 overflow-x-auto"
        data-paper-size={paperSize}
        data-size={paperSize}
        data-parent-container="salary-sheet-print"
      >
        <div
          ref={printRef}
          id="printable-voucher"
          data-paper-size={paperSize}
          data-page-size={paperSize}
          data-size={paperSize}
          data-orientation={paperOrientation}
          className={`bg-white text-slate-900 shadow-2xl transition-all border border-slate-300 rounded-sm print:m-0 print:p-0 print:border-none print:shadow-none print:w-full flex flex-col items-center ${
            paperSize === 'Letter'
              ? 'paper-size-letter voucher-size-letter format-letter print-letter'
              : 'paper-size-a4 voucher-size-a4 format-a4 print-a4'
          } ${
            paperOrientation === 'landscape'
              ? (paperSize === 'Letter'
                  ? 'w-full max-w-[1140px] min-w-[960px] p-5 text-[9.5px]'
                  : 'w-full max-w-[1240px] min-w-[1020px] p-8 text-[10px]')
              : (paperSize === 'Letter'
                  ? 'w-full max-w-[880px] min-w-[760px] p-5 text-[9px]'
                  : 'w-full max-w-[860px] min-w-[760px] p-6 text-[9.5px]')
          }`}
        >
          {/* Header Block: HR Technology */}
          <div className="border-b-2 border-slate-800 pb-3 mb-4 text-center">
            <div className="flex items-center justify-between">
              {/* Left Brand Badge */}
              <div className="w-16 h-16 rounded border-2 border-slate-800 flex flex-col items-center justify-center p-1 bg-amber-50">
                <span className="text-[14px] font-black text-amber-700 tracking-tighter">HR</span>
                <span className="text-[8px] font-extrabold text-slate-900">TECHNOLOGY</span>
              </div>

              {/* Center Company Title */}
              <div className="flex-1 px-4">
                <h1 className="text-2xl font-black tracking-wider text-slate-900 uppercase font-serif">
                  {companyProfile.name}
                </h1>
                <h2 className="text-base font-bold text-slate-700 mt-0.5">
                  {companyProfile.bengaliName}
                </h2>
                <p className="text-[11px] text-slate-600 italic font-medium mt-0.5">
                  {companyProfile.tagline}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {companyProfile.address} | Phone: {companyProfile.phone}
                </p>
              </div>

              {/* Right Document Seal */}
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-emerald-700 flex flex-col items-center justify-center p-1 bg-emerald-50 text-[9px] font-bold text-emerald-800 uppercase tracking-tighter text-center leading-tight">
                <span>OFFICIAL</span>
                <span className="text-[10px] font-black">PAYROLL</span>
                <span>SEAL</span>
              </div>
            </div>

            {/* Title Ribbon */}
            <div className="mt-3 bg-slate-900 text-white py-1 px-4 rounded flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span>MONTHLY SALARY &amp; OVERTIME WAGES STATEMENT</span>
                <span>/</span>
                <span className="font-normal font-sans">মাসিক কর্মকর্তা ও কর্মচারীদের বেতন ও ওভারটাইম মজুরি বিবরণী</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span>MONTH: <strong className="text-amber-400 font-bold">{monthNameEn.toUpperCase()}</strong></span>
                <span>({monthNameBn})</span>
                <span>|</span>
                <span>STAFF: <strong>{salaryEntries.length}</strong></span>
              </div>
            </div>
          </div>

          {/* Salary Sheet Tabular Grid */}
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-200 text-slate-900 border-b border-slate-400 text-center font-bold">
                  <th className="border border-slate-400 px-1 py-1 w-7">
                    {language === 'bn' ? 'নং' : language === 'en' ? 'SL' : 'SL / নং'}
                  </th>
                  <th className="border border-slate-400 px-1 py-1 w-14">
                    {language === 'bn' ? 'আইডি' : language === 'en' ? 'ID' : 'ID / কোড'}
                  </th>
                  <th className="border border-slate-400 px-2 py-1 text-left min-w-[160px]">
                    {language === 'bn' ? 'কর্মচারীর নাম ও পদবী' : language === 'en' ? 'Employee Name & Role' : 'Employee Name & Designation'}
                  </th>
                  <th className="border border-slate-400 px-1.5 py-1 text-right w-16">
                    {language === 'bn' ? 'মূল বেতন' : language === 'en' ? 'Basic' : 'Basic (মূল)'}
                  </th>
                  <th className="border border-slate-400 px-1.5 py-1 text-right w-16">
                    {language === 'bn' ? 'ভাতা' : language === 'en' ? 'Allowances' : 'Allowances (ভাতা)'}
                  </th>
                  <th className="border border-slate-400 px-1 py-1 text-center w-14">
                    {language === 'bn' ? 'হাজির দিন' : language === 'en' ? 'Duty/Days' : 'Duty/Days'}
                  </th>
                  <th className="border border-slate-400 px-1.5 py-1 text-right w-16">
                    {language === 'bn' ? 'ওভারটাইম' : language === 'en' ? 'Overtime' : 'Overtime (ও/টি)'}
                  </th>
                  <th className="border border-slate-400 px-1 py-1 text-right w-14">
                    {language === 'bn' ? 'বোনাস' : language === 'en' ? 'Bonus' : 'Bonus'}
                  </th>
                  <th className="border border-slate-400 px-1.5 py-1 text-right w-18 bg-slate-300 font-black">
                    {language === 'bn' ? 'মোট প্রদেয়' : language === 'en' ? 'Gross' : 'Gross (মোট)'}
                  </th>
                  <th className="border border-slate-400 px-1.5 py-1 text-right w-16 text-rose-800 bg-rose-50/80">
                    {language === 'bn' ? 'অগ্রিম কর্তন' : language === 'en' ? 'Advance Ded.' : 'Advance (অগ্রিম)'}
                  </th>
                  <th className="border border-slate-400 px-1 py-1 text-right w-14 text-rose-800 bg-rose-50/80">
                    {language === 'bn' ? 'অন্যান্য কর্তন' : language === 'en' ? 'Other Ded.' : 'Other Ded.'}
                  </th>
                  <th className="border border-slate-400 px-2 py-1 text-right w-20 bg-emerald-100/90 text-emerald-950 font-black">
                    {language === 'bn' ? 'নিট প্রদেয়' : language === 'en' ? 'Net Pay' : 'Net Pay (নিট)'}
                  </th>
                  <th className="border border-slate-400 px-1.5 py-1 text-center w-16">
                    {language === 'bn' ? 'পেমেন্ট মাধ্যম' : language === 'en' ? 'Pay Mode' : 'Mode'}
                  </th>
                  <th className="border border-slate-400 px-2 py-1 text-center w-28 print:w-32">
                    {language === 'bn' ? 'কর্মচারীর স্বাক্ষর' : language === 'en' ? "Signature" : 'Receiver Signature'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {salaryEntries.map((row, index) => {
                  const hasAdvance = row.advanceDeduction > 0;
                  return (
                    <tr
                      key={row.id}
                      style={row.rowColor ? { backgroundColor: row.rowColor } : undefined}
                      className={`border-b border-slate-300 hover:opacity-90 transition-opacity ${
                        !row.rowColor ? (index % 2 === 1 ? 'bg-slate-50/60' : 'bg-white') : ''
                      }`}
                    >
                      {/* SL */}
                      <td className="border border-slate-400 px-1 py-1.5 text-center font-mono text-slate-700">
                        {language === 'bn' ? toBengaliDigits(index + 1) : index + 1}
                      </td>

                      {/* ID */}
                      <td className="border border-slate-400 px-1 py-1.5 text-center font-mono font-bold text-slate-800">
                        {row.empCode}
                      </td>

                      {/* Name & Designation */}
                      <td className="border border-slate-400 px-2 py-1.5 text-left">
                        <div className="font-bold text-slate-900 text-[11px] leading-tight flex items-center justify-between">
                          <span>{row.employeeName}</span>
                          {onSelectEmployeePayslip && (
                            <button
                              onClick={() => onSelectEmployeePayslip(row)}
                              className="print:hidden text-[9px] text-blue-600 hover:text-blue-800 underline ml-1"
                              title="Print Payslip"
                            >
                              Payslip
                            </button>
                          )}
                        </div>
                        <div className="text-[9px] text-slate-600 leading-tight">
                          {row.designation}
                        </div>
                        <div className="text-[8.5px] text-slate-400">
                          {row.department}
                        </div>
                      </td>

                      {/* Basic */}
                      <td className="border border-slate-400 px-1.5 py-1.5 text-right font-mono">
                        {language === 'bn' ? toBengaliDigits(formatTaka(row.basicSalary)) : formatTaka(row.basicSalary)}
                      </td>

                      {/* Allowances */}
                      <td className="border border-slate-400 px-1.5 py-1.5 text-right font-mono">
                        {language === 'bn' ? toBengaliDigits(formatTaka(row.totalAllowance)) : formatTaka(row.totalAllowance)}
                      </td>

                      {/* Duty / Days */}
                      <td className="border border-slate-400 px-1 py-1.5 text-center font-mono text-[9px]">
                        <span className="font-semibold text-slate-900">{row.dutyDays}</span>
                        <span className="text-slate-400">/{row.workingDaysInMonth}</span>
                        {row.absentDays > 0 && (
                          <div className="text-[8px] text-rose-600">
                            (-{row.absentDays}d)
                          </div>
                        )}
                      </td>

                      {/* Overtime */}
                      <td className="border border-slate-400 px-1.5 py-1.5 text-right font-mono text-[9px]">
                        {row.overtimeHours > 0 ? (
                          <div>
                            <span className="font-semibold text-slate-800">{row.overtimeHours}h</span>
                            <div className="text-[8.5px] text-emerald-700">
                              +৳{formatTaka(row.overtimeAmount)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      {/* Bonus */}
                      <td className="border border-slate-400 px-1 py-1.5 text-right font-mono text-[9px]">
                        {row.bonusAmount > 0 ? (
                          <span className="text-emerald-700 font-semibold">
                            +{formatTaka(row.bonusAmount)}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      {/* Gross */}
                      <td className="border border-slate-400 px-1.5 py-1.5 text-right font-mono font-bold text-slate-900 bg-slate-100/70">
                        {language === 'bn' ? toBengaliDigits(formatTaka(row.grossPayable)) : formatTaka(row.grossPayable)}
                      </td>

                      {/* Advance Deduction (Highlight clearly!) */}
                      <td className="border border-slate-400 px-1.5 py-1.5 text-right font-mono text-rose-700 font-semibold bg-rose-50/40">
                        {hasAdvance ? (
                          <div>
                            <span>-{formatTaka(row.advanceDeduction)}</span>
                            <div className="text-[7.5px] text-rose-500 font-sans uppercase">
                              (অগ্রিম কর্তন)
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>

                      {/* Other Deduction (Absent, fine) */}
                      <td className="border border-slate-400 px-1 py-1.5 text-right font-mono text-rose-600 text-[9px] bg-rose-50/40">
                        {row.absentDeduction + row.otherDeductions > 0 ? (
                          `-${formatTaka(row.absentDeduction + row.otherDeductions)}`
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>

                      {/* Net Payable Salary */}
                      <td className="border border-slate-400 px-2 py-1.5 text-right font-mono font-black text-emerald-950 text-[11px] bg-emerald-50">
                        {language === 'bn' ? toBengaliDigits(formatTaka(row.netPayable)) : `৳ ${formatTaka(row.netPayable)}`}
                      </td>

                      {/* Payment Method */}
                      <td className="border border-slate-400 px-1.5 py-1.5 text-center text-[9px] font-medium text-slate-700">
                        <span className={`px-1 py-0.5 rounded text-[8.5px] ${
                          row.paymentMode === 'bKash' ? 'bg-pink-100 text-pink-800' :
                          row.paymentMode === 'Bank Transfer' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {row.paymentMode}
                        </span>
                      </td>

                      {/* Signature Box */}
                      <td className="border border-slate-400 px-2 py-1.5 text-center">
                        <div className="h-7 border-b border-dashed border-slate-300 flex items-end justify-center text-[8px] text-slate-300">
                          {/* Signature line for physical signing */}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* Grand Total Footer */}
              <tfoot>
                <tr className="bg-slate-300 text-slate-900 font-black border-t-2 border-slate-500 text-center">
                  <td colSpan={3} className="border border-slate-400 px-2 py-2 text-left">
                    <span className="text-xs uppercase">
                      {language === 'bn' ? 'সর্বমোট (Grand Total):' : 'Grand Total:'}
                    </span>
                    <span className="ml-2 font-normal font-mono text-[10px] text-slate-700">
                      [{salaryEntries.length} Employees]
                    </span>
                  </td>
                  <td className="border border-slate-400 px-1.5 py-2 text-right font-mono">
                    {formatTaka(totals.basic)}
                  </td>
                  <td className="border border-slate-400 px-1.5 py-2 text-right font-mono">
                    {formatTaka(totals.allowance)}
                  </td>
                  <td className="border border-slate-400 px-1 py-2 text-center font-mono text-[9px]">
                    -
                  </td>
                  <td className="border border-slate-400 px-1.5 py-2 text-right font-mono text-[9px]">
                    {totals.overtimeHours}h / ৳{formatTaka(totals.overtimeAmount)}
                  </td>
                  <td className="border border-slate-400 px-1 py-2 text-right font-mono text-[9px]">
                    ৳{formatTaka(totals.bonus)}
                  </td>
                  <td className="border border-slate-400 px-1.5 py-2 text-right font-mono text-[11px] bg-slate-400/40">
                    ৳{formatTaka(totals.gross)}
                  </td>
                  <td className="border border-slate-400 px-1.5 py-2 text-right font-mono text-rose-900 bg-rose-100">
                    -৳{formatTaka(totals.advance)}
                  </td>
                  <td className="border border-slate-400 px-1 py-2 text-right font-mono text-rose-800 bg-rose-100 text-[9px]">
                    -৳{formatTaka(totals.absentDeduction + totals.otherDeductions)}
                  </td>
                  <td className="border border-slate-400 px-2 py-2 text-right font-mono text-xs text-emerald-950 bg-emerald-200">
                    ৳ {formatTaka(totals.netPayable)}
                  </td>
                  <td colSpan={2} className="border border-slate-400 px-2 py-2 text-left font-sans font-normal text-[9px] text-slate-700">
                    Total Advance Deducted: ৳ {formatTaka(totals.advance)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Amount in words & Notes */}
          <div className="mt-3 p-2 bg-slate-50 border border-slate-300 rounded text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <span className="font-bold text-slate-800">Total Net Payable (কথায়): </span>
              <span className="font-serif italic font-semibold text-slate-900">
                {numberToWordsInTaka(totals.netPayable)}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              Printed on: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </div>
          </div>

          {/* Official Sign-off Blocks */}
          {showSignatures && (
            <div 
              data-signatures-footer="true" 
              className="signature-section mt-12 pt-4 border-t border-slate-300 grid grid-cols-4 gap-4 text-center"
            >
              <div>
                <div className="sig-line h-10 border-b border-dashed border-slate-400 mb-1"></div>
                <div className="text-[10px] font-bold text-slate-800 uppercase tracking-tight">
                  {companyProfile.accountant}
                </div>
                <div className="text-[9px] text-slate-600">
                  Prepared By (হিসাব সহকারী)
                </div>
              </div>

              <div>
                <div className="sig-line h-10 border-b border-dashed border-slate-400 mb-1"></div>
                <div className="text-[10px] font-bold text-slate-800 uppercase tracking-tight">
                  Senior Accountant
                </div>
                <div className="text-[9px] text-slate-600">
                  Checked &amp; Verified (হিসাবরক্ষক)
                </div>
              </div>

              <div>
                <div className="sig-line h-10 border-b border-dashed border-slate-400 mb-1"></div>
                <div className="text-[10px] font-bold text-slate-800 uppercase tracking-tight">
                  {companyProfile.manager}
                </div>
                <div className="text-[9px] text-slate-600">
                  Factory In-Charge (কারখানা ইন-চার্জ)
                </div>
              </div>

              <div>
                <div className="sig-line h-10 border-b border-dashed border-slate-400 mb-1"></div>
                <div className="text-[10px] font-bold text-slate-800 uppercase tracking-tight text-amber-900">
                  {companyProfile.proprietor}
                </div>
                <div className="text-[9px] text-slate-600">
                  Managing Director / Proprietor
                </div>
              </div>
            </div>
          )}

          {/* Print-Only Legal Warranty & Business Branding Disclaimer Footer (Fixed at the very bottom of every page during print) */}
          <footer
            data-print-footer="true"
            className={`print-only-footer-disclaimer ${
              previewPrintFooter 
                ? 'block mt-8 pt-3 border-t-2 border-slate-400 bg-slate-50 p-3 rounded-md shadow-sm' 
                : 'hidden'
            } print:block`}
          >
            {/* Business Branding Ribbon */}
            <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-400/80 text-[7.5px] leading-tight">
              <div className="flex items-center gap-1.5 font-bold text-slate-900">
                <span className="uppercase text-amber-900 font-black tracking-wide">{companyProfile.name}</span>
                <span className="text-slate-400">|</span>
                <span className="text-slate-700 font-semibold">{companyProfile.bengaliName}</span>
                <span className="text-slate-400">|</span>
                <span className="text-slate-600 font-medium">Architectural Aluminium &amp; Structural Glazing Specialists</span>
              </div>
              <div className="font-mono text-[7px] text-slate-500 font-medium">
                HQ &amp; Plant: {companyProfile.address} • Hotline: {companyProfile.phone}
              </div>
            </div>

            {/* Legal Warranty Terms Grid */}
            <div className="grid grid-cols-4 gap-2.5 text-[6.2px] leading-snug text-slate-600">
              {/* Aluminium Warranty Terms */}
              <div className="border-r border-slate-300 pr-2">
                <div className="font-bold text-slate-900 uppercase text-[6.8px] mb-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-700 inline-block shrink-0"></span>
                  Aluminium Framing Warranty
                </div>
                <p>
                  <strong>10-Year Structural Guarantee:</strong> Architectural-grade anodized and powder-coated aluminium frames are warranted against corrosion, delamination, peeling, and alloy degradation under standard environmental conditions. Excludes mechanical impacts, acidic washing, and structural building deflection.
                </p>
              </div>

              {/* Glass & Glazing Warranty Terms */}
              <div className="border-r border-slate-300 pr-2">
                <div className="font-bold text-slate-900 uppercase text-[6.8px] mb-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-700 inline-block shrink-0"></span>
                  Glass &amp; Glazing Terms
                </div>
                <p>
                  <strong>2-Year Glazing Warranty:</strong> Tempered, laminated, reflective, and double-glazed units are guaranteed against manufacturing seal failure, fogging, and mirror desilvering. Glass breakage resulting from physical collisions, structural settling, or thermal shock from unapproved adhesive films is strictly excluded.
                </p>
              </div>

              {/* Hardware & Fitment Compliance */}
              <div className="border-r border-slate-300 pr-2">
                <div className="font-bold text-slate-900 uppercase text-[6.8px] mb-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 inline-block shrink-0"></span>
                  Hardware &amp; Installation
                </div>
                <p>
                  <strong>1-Year Replacement:</strong> Genuine operational fittings (friction stays, rollers, concealed locks) carry a 1-year replacement warranty. All weatherproofing structural silicones comply with international industrial sealant standards (ASTM C1184).
                </p>
              </div>

              {/* Statutory Notice & Commercial Validity */}
              <div>
                <div className="font-bold text-slate-900 uppercase text-[6.8px] mb-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-800 inline-block shrink-0"></span>
                  Commercial Validity &amp; Branding
                </div>
                <p>
                  <strong>Statutory Notice:</strong> Official computer-generated record of {companyProfile.name}. Strictly proprietary. Any unauthorized reproduction, tampering, alteration, or duplicate claim is legally prohibited and enforceable under applicable commercial laws.
                </p>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
