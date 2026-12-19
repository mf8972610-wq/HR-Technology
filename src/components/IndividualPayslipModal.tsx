import React, { useRef } from 'react';
import { X, Printer, Download, User, Calendar, CreditCard, ShieldCheck } from 'lucide-react';
import { SalarySheetEntry, CompanyProfile, SalaryAdvance } from '../types';
import { formatTaka, numberToWordsInTaka } from '../utils/numberToWordsBangla';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface IndividualPayslipModalProps {
  entry: SalarySheetEntry | null;
  companyProfile: CompanyProfile;
  advances: SalaryAdvance[];
  onClose: () => void;
}

export const IndividualPayslipModal: React.FC<IndividualPayslipModalProps> = ({
  entry,
  companyProfile,
  advances,
  onClose,
}) => {
  const payslipRef = useRef<HTMLDivElement>(null);

  if (!entry) return null;

  // Matching advances for this employee in this month
  const empAdvances = advances.filter(
    (a) => a.employeeId === entry.employeeId && a.deductionMonth === entry.month
  );

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5',
    });

    // Header
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(companyProfile.name, doc.internal.pageSize.getWidth() / 2, 12, { align: 'center' });

    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(companyProfile.bengaliName, doc.internal.pageSize.getWidth() / 2, 17, { align: 'center' });
    doc.text(companyProfile.address, doc.internal.pageSize.getWidth() / 2, 21, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(`SALARY PAY SLIP - ${entry.month}`, doc.internal.pageSize.getWidth() / 2, 27, { align: 'center' });

    // Details Box
    doc.setFontSize(8);
    doc.text(`Employee ID: ${entry.empCode}`, 14, 34);
    doc.text(`Name: ${entry.employeeName}`, 14, 39);
    doc.text(`Designation: ${entry.designation}`, 14, 44);
    doc.text(`Department: ${entry.department}`, 14, 49);

    doc.text(`Duty Days: ${entry.dutyDays} / ${entry.workingDaysInMonth}`, 90, 34);
    doc.text(`Overtime: ${entry.overtimeHours} hours`, 90, 39);
    doc.text(`Payment Mode: ${entry.paymentMode}`, 90, 44);
    doc.text(`Status: ${entry.paymentStatus}`, 90, 49);

    // Earnings & Deductions Table
    autoTable(doc, {
      startY: 53,
      head: [['Earnings Head', 'Amount (৳)', 'Deductions Head', 'Amount (৳)']],
      body: [
        ['Basic Salary', formatTaka(entry.basicSalary), 'Advance Deduction', formatTaka(entry.advanceDeduction)],
        ['House Rent', formatTaka(entry.houseRent), 'Absent Deduction', formatTaka(entry.absentDeduction)],
        ['Food Allowance', formatTaka(entry.foodAllowance), 'Other Deductions', formatTaka(entry.otherDeductions)],
        ['Conveyance', formatTaka(entry.conveyance), '', ''],
        [`Overtime (${entry.overtimeHours} hrs)`, formatTaka(entry.overtimeAmount), '', ''],
        ['Bonus / Incentive', formatTaka(entry.bonusAmount), '', ''],
      ],
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42], fontSize: 8 },
      styles: { fontSize: 7.5, cellPadding: 1.5 },
      foot: [
        ['Total Gross', formatTaka(entry.grossPayable), 'Total Deductions', formatTaka(entry.totalDeductions)],
        ['NET PAYABLE', { content: `৳ ${formatTaka(entry.netPayable)}`, colSpan: 3, styles: { halign: 'center', fontStyle: 'bold', fontSize: 9 } }]
      ],
      footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 6;
    doc.setFontSize(7.5);
    doc.text(`In Words: ${numberToWordsInTaka(entry.netPayable)}`, 14, finalY);

    const sigY = finalY + 18;
    doc.text('___________________', 20, sigY);
    doc.text('Employee Signature', 22, sigY + 4);

    doc.text('___________________', 95, sigY);
    doc.text('Authorized Signatory', 97, sigY + 4);

    doc.save(`PaySlip_${entry.empCode}_${entry.month}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-2xl w-full max-w-2xl text-slate-100 flex flex-col my-auto overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-3.5 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-bold text-sm text-white">
                Employee Salary Pay Slip - {entry.employeeName}
              </h3>
              <p className="text-[11px] text-slate-400">
                Month: {entry.month} | Code: {entry.empCode}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Pay Slip Body */}
        <div className="p-6 bg-slate-950 flex justify-center overflow-x-auto">
          <div
            ref={payslipRef}
            className="bg-white text-slate-900 w-full max-w-xl p-6 border-2 border-slate-800 rounded shadow-md text-xs font-sans"
          >
            {/* Slip Header */}
            <div className="text-center border-b-2 border-slate-800 pb-3 mb-3">
              <h2 className="text-base font-black uppercase text-slate-900 font-serif tracking-wide">
                {companyProfile.name}
              </h2>
              <h3 className="text-xs font-bold text-slate-700">
                {companyProfile.bengaliName}
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {companyProfile.address} | Phone: {companyProfile.phone}
              </p>
              <div className="inline-block mt-2 bg-slate-900 text-white px-3 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                SALARY PAY SLIP / বেতন রসিদ ({entry.month})
              </div>
            </div>

            {/* Employee Meta Grid */}
            <div className="grid grid-cols-2 gap-2 p-2 bg-slate-50 border border-slate-300 rounded mb-3 text-[11px]">
              <div>
                <span className="text-slate-500">Employee ID: </span>
                <strong className="text-slate-900 font-mono">{entry.empCode}</strong>
              </div>
              <div>
                <span className="text-slate-500">Duty Days: </span>
                <strong className="text-slate-900">{entry.dutyDays} / {entry.workingDaysInMonth} days</strong>
              </div>
              <div>
                <span className="text-slate-500">Name: </span>
                <strong className="text-slate-900">{entry.employeeName}</strong>
              </div>
              <div>
                <span className="text-slate-500">Overtime: </span>
                <strong className="text-slate-900">{entry.overtimeHours} hrs (৳{entry.overtimeAmount})</strong>
              </div>
              <div>
                <span className="text-slate-500">Designation: </span>
                <span className="text-slate-800 font-medium">{entry.designation}</span>
              </div>
              <div>
                <span className="text-slate-500">Payment Mode: </span>
                <span className="text-slate-800 font-semibold">{entry.paymentMode}</span>
              </div>
            </div>

            {/* Breakdown Table */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              {/* Earnings */}
              <div className="border border-slate-300 rounded overflow-hidden">
                <div className="bg-slate-100 font-bold p-1.5 border-b border-slate-300 text-slate-800 flex justify-between">
                  <span>EARNINGS (উপার্জন)</span>
                  <span>AMOUNT (৳)</span>
                </div>
                <div className="p-2 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Basic Salary (মূল বেতন):</span>
                    <span className="font-mono">{formatTaka(entry.basicSalary)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">House Rent (বাড়ি ভাড়া):</span>
                    <span className="font-mono">{formatTaka(entry.houseRent)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Food Allowance (খাবার ভাতা):</span>
                    <span className="font-mono">{formatTaka(entry.foodAllowance)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Conveyance (যাতায়াত):</span>
                    <span className="font-mono">{formatTaka(entry.conveyance)}</span>
                  </div>
                  {entry.overtimeAmount > 0 && (
                    <div className="flex justify-between text-emerald-800 font-medium">
                      <span>Overtime ({entry.overtimeHours}h):</span>
                      <span className="font-mono">+{formatTaka(entry.overtimeAmount)}</span>
                    </div>
                  )}
                  {entry.bonusAmount > 0 && (
                    <div className="flex justify-between text-emerald-800 font-medium">
                      <span>Incentive / Bonus:</span>
                      <span className="font-mono">+{formatTaka(entry.bonusAmount)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-200 pt-1 font-bold flex justify-between text-slate-900">
                    <span>Total Gross:</span>
                    <span className="font-mono">৳ {formatTaka(entry.grossPayable)}</span>
                  </div>
                </div>
              </div>

              {/* Deductions */}
              <div className="border border-slate-300 rounded overflow-hidden">
                <div className="bg-slate-100 font-bold p-1.5 border-b border-slate-300 text-slate-800 flex justify-between">
                  <span>DEDUCTIONS (কর্তন)</span>
                  <span>AMOUNT (৳)</span>
                </div>
                <div className="p-2 space-y-1 text-[11px]">
                  <div className="flex justify-between text-rose-700 font-medium">
                    <span>Advance (অগ্রিম কর্তন):</span>
                    <span className="font-mono">
                      {entry.advanceDeduction > 0 ? `-${formatTaka(entry.advanceDeduction)}` : '0'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Absent ({entry.absentDays} days):</span>
                    <span className="font-mono">
                      {entry.absentDeduction > 0 ? `-${formatTaka(entry.absentDeduction)}` : '0'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Other Deductions:</span>
                    <span className="font-mono">
                      {entry.otherDeductions > 0 ? `-${formatTaka(entry.otherDeductions)}` : '0'}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 pt-1 font-bold flex justify-between text-rose-800">
                    <span>Total Deductions:</span>
                    <span className="font-mono">-৳ {formatTaka(entry.totalDeductions)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Matching Advances History if any */}
            {empAdvances.length > 0 && (
              <div className="mb-3 p-2 bg-rose-50/70 border border-rose-200 rounded text-[10px]">
                <strong className="text-rose-900 block mb-0.5">Adjusted Advance Detail:</strong>
                <ul className="space-y-0.5">
                  {empAdvances.map((adv) => (
                    <li key={adv.id} className="flex justify-between text-rose-800">
                      <span>• {adv.date} ({adv.advanceNo}): {adv.reason}</span>
                      <span className="font-mono font-bold">৳ {formatTaka(adv.amount)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Net Amount Banner */}
            <div className="bg-emerald-50 border-2 border-emerald-600 rounded p-2.5 flex items-center justify-between mb-4">
              <div>
                <span className="text-[10px] text-emerald-800 uppercase font-bold block">
                  NET TAKE HOME PAYABLE SALARY (সর্বমোট নিট প্রদেয় বেতন):
                </span>
                <span className="text-xs italic text-slate-700">
                  {numberToWordsInTaka(entry.netPayable)}
                </span>
              </div>
              <div className="text-lg font-black text-emerald-900 font-mono">
                ৳ {formatTaka(entry.netPayable)}
              </div>
            </div>

            {/* Signature Area */}
            <div className="pt-6 grid grid-cols-2 gap-8 text-center text-[10px]">
              <div>
                <div className="border-b border-dashed border-slate-400 mb-1 h-6"></div>
                <span className="text-slate-700">Employee Signature (গ্রহণকারীর স্বাক্ষর)</span>
              </div>
              <div>
                <div className="border-b border-dashed border-slate-400 mb-1 h-6"></div>
                <span className="text-slate-700 font-bold uppercase">{companyProfile.name}</span>
                <div className="text-[9px] text-slate-500">Authorized Officer / Manager</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
