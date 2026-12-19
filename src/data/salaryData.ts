import { Employee, SalaryAdvance, SalarySheetEntry, CompanyProfile } from '../types';

export const INITIAL_COMPANY_PROFILE: CompanyProfile = {
  name: "HR Technology",
  bengaliName: "HR Technology",
  tagline: "Business Management, Billing, Inventory, Ledger & Salary System",
  address: "",
  phone: "",
  email: "",
  proprietor: "",
  accountant: "",
  manager: "",
  logoUrl: "",
};

export const INITIAL_CUSTOM_MONTHS: string[] = [
  "May 2026",
  "June 2026",
  "July 2026",
  "August 2026",
  "September 2026",
];

export const INITIAL_EMPLOYEES: Employee[] = [];

export const INITIAL_ADVANCES: SalaryAdvance[] = [];

export function generateInitialSalarySheet(month: string = "June 2026"): SalarySheetEntry[] {
  const workingDays = 26;

  return INITIAL_EMPLOYEES.map((emp) => {
    const totalAllowance = emp.houseRent + emp.foodAllowance + emp.conveyance;

    let dutyDays = 26;
    let absentDays = 0;
    let overtimeHours = 0;
    let bonusAmount = 0;
    let otherDeductions = 0;

    // Realistic overtime and hours based on designation
    if (emp.id === "emp-1") {
      dutyDays = 26;
      overtimeHours = 24;
      bonusAmount = 500;
    } else if (emp.id === "emp-2") {
      dutyDays = 25;
      absentDays = 1;
      overtimeHours = 18;
    } else if (emp.id === "emp-3") {
      dutyDays = 26;
      overtimeHours = 15;
    } else if (emp.id === "emp-4") {
      dutyDays = 26;
      overtimeHours = 20;
    } else if (emp.id === "emp-5") {
      dutyDays = 26;
      overtimeHours = 28;
      bonusAmount = 500;
    } else if (emp.id === "emp-6") {
      dutyDays = 26;
      overtimeHours = 22;
      bonusAmount = 1000;
    } else if (emp.id === "emp-7") {
      dutyDays = 26;
      overtimeHours = 12;
      bonusAmount = 1500;
    } else if (emp.id === "emp-8") {
      dutyDays = 26;
      overtimeHours = 20;
    } else if (emp.id === "emp-9") {
      dutyDays = 25;
      absentDays = 1;
      overtimeHours = 16;
    } else if (emp.id === "emp-10") {
      dutyDays = 26;
      overtimeHours = 14;
    } else if (emp.id === "emp-11") {
      dutyDays = 26;
      overtimeHours = 10;
    } else if (emp.id === "emp-12") {
      dutyDays = 24;
      absentDays = 2;
      overtimeHours = 12;
    } else if (emp.id === "emp-13") {
      dutyDays = 26;
      overtimeHours = 10;
    }

    const perDaySalary = Math.round(emp.basicSalary / workingDays);
    const absentDeduction = absentDays * perDaySalary;
    const overtimeAmount = overtimeHours * emp.overtimeHourlyRate;
    const grossPayable = emp.basicSalary + totalAllowance + overtimeAmount + bonusAmount;

    // Advances match
    const empAdvances = INITIAL_ADVANCES.filter(
      (a) => a.employeeId === emp.id && (a.deductionMonth === month || a.month === month)
    );
    const advanceDeduction = empAdvances.reduce((sum, a) => sum + a.amount, 0);

    const totalDeductions = absentDeduction + advanceDeduction + otherDeductions;
    const netPayable = grossPayable - totalDeductions;

    return {
      id: `sal-${month.replace(/\s+/g, '-')}-${emp.id}`,
      month,
      employeeId: emp.id,
      empCode: emp.empId,
      employeeName: emp.name,
      designation: emp.designation,
      department: emp.department,
      basicSalary: emp.basicSalary,
      houseRent: emp.houseRent,
      foodAllowance: emp.foodAllowance,
      conveyance: emp.conveyance,
      totalAllowance,
      workingDaysInMonth: workingDays,
      dutyDays,
      absentDays,
      absentDeduction,
      overtimeHours,
      overtimeHourlyRate: emp.overtimeHourlyRate,
      overtimeAmount,
      bonusAmount,
      grossPayable,
      advanceDeduction,
      otherDeductions,
      totalDeductions,
      netPayable,
      paymentStatus: "Unpaid",
      paymentMode: emp.paymentMethod as any,
      voucherNo: `V-${emp.empId}`,
      rowColor: emp.rowColor,
      paidSignature: false,
      remarks: `${month} salary with overtime & advance adjustment`,
    };
  });
}
