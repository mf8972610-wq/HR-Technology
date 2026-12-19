import { AccountHeadItem, DatabaseConfig, ExpenseVoucher } from '../types';

export const INITIAL_ACCOUNT_HEADS: AccountHeadItem[] = [
  // Utilities & IT
  { id: '1', code: 'ACC-01', name: 'Electric Bill', category: 'Utilities & IT', monthlyBudget: 45000, description: 'Monthly commercial factory & office electricity power billing' },
  { id: '2', code: 'ACC-02', name: 'Electrical goods expenses', category: 'Utilities & IT', monthlyBudget: 15000, description: 'Cables, bulbs, circuit breakers, and electrical equipment replacements' },
  { id: '3', code: 'ACC-03', name: 'Internet Bill', category: 'Utilities & IT', monthlyBudget: 8000, description: 'High-speed broadband, static IP, and Wi-Fi infrastructure' },
  { id: '4', code: 'ACC-04', name: 'Telephone Bill', category: 'Utilities & IT', monthlyBudget: 3500, description: 'Landline and PABX inter-department communication expenses' },
  { id: '5', code: 'ACC-05', name: 'Mobile Bill', category: 'Utilities & IT', monthlyBudget: 12000, description: 'Postpaid company SIM allocations for management & marketing' },
  { id: '6', code: 'ACC-06', name: 'Software Maintenance', category: 'Utilities & IT', monthlyBudget: 25000, description: 'DevExpress ERP licenses, SQL server maintenance, and IT support' },
  { id: '7', code: 'ACC-07', name: 'Security Bill', category: 'Utilities & IT', monthlyBudget: 30000, description: 'Night guard service, CCTV surveillance, and security agency bills' },

  // Factory & Production
  { id: '8', code: 'ACC-08', name: 'Factory Maintenance', category: 'Factory & Production', monthlyBudget: 60000, description: 'Industrial plant floor, civil works, and general factory overhead' },
  { id: '9', code: 'ACC-09', name: 'Labour wages', category: 'Factory & Production', monthlyBudget: 180000, description: 'Daily and weekly contract labour for factory operations' },
  { id: '10', code: 'ACC-10', name: 'Loading-Unloading Expenses', category: 'Factory & Production', monthlyBudget: 40000, description: 'Labour charges for raw material receiving and finished goods dispatch' },
  { id: '11', code: 'ACC-11', name: 'Repairs & Maintenance (Factory)', category: 'Factory & Production', monthlyBudget: 55000, description: 'Heavy machinery overhaul, motor servicing, and tooling replacements' },

  // Fleet & Transport
  { id: '12', code: 'ACC-12', name: 'Fuel bill for vehicles', category: 'Fleet & Transport', monthlyBudget: 65000, description: 'Octane, diesel, and CNG refilling for transport fleet and pickups' },
  { id: '13', code: 'ACC-13', name: 'Installment For Vehicles', category: 'Fleet & Transport', monthlyBudget: 90000, description: 'Monthly lease and bank installment payments for company commercial vehicles' },
  { id: '14', code: 'ACC-14', name: 'Repairs & Maintenance (Vehicles)', category: 'Fleet & Transport', monthlyBudget: 35000, description: 'Tire replacement, engine tuning, mobilization and periodic servicing' },
  { id: '15', code: 'ACC-15', name: 'Transport Expenses', category: 'Fleet & Transport', monthlyBudget: 50000, description: 'Rented trucks, freight charges, and logistics distribution costs' },
  { id: '16', code: 'ACC-16', name: 'Van & Cycle', category: 'Fleet & Transport', monthlyBudget: 8000, description: 'Maintenance and parts for delivery vans, cycles, and local messengers' },

  // Staff Welfare & HR
  { id: '17', code: 'ACC-17', name: 'Salary & Bonus', category: 'Staff Welfare', monthlyBudget: 450000, description: 'Permanent staff salaries, festival bonuses, and executive allowances' },
  { id: '18', code: 'ACC-18', name: 'Incentive Bonus', category: 'Staff Welfare', monthlyBudget: 50000, description: 'Sales target incentives and performance rewards for staff' },
  { id: '19', code: 'ACC-19', name: 'Food Allowance', category: 'Staff Welfare', monthlyBudget: 40000, description: 'Daily lunch subsidies and duty meal provisions for office & factory' },
  { id: '20', code: 'ACC-20', name: 'Tiffin Bill', category: 'Staff Welfare', monthlyBudget: 18000, description: 'Afternoon refreshments, tea, biscuits, and overtime snacks' },
  { id: '21', code: 'ACC-21', name: 'Entertainments', category: 'Staff Welfare', monthlyBudget: 15000, description: 'Executive hospitality, corporate client meetings, and social events' },
  { id: '22', code: 'ACC-22', name: 'Guest Allowance', category: 'Staff Welfare', monthlyBudget: 12000, description: 'Protocol allowance for foreign suppliers, buyers, and technical auditors' },
  { id: '23', code: 'ACC-23', name: 'Hotel Rent', category: 'Staff Welfare', monthlyBudget: 30000, description: 'Accommodation for outstation marketing officers and visiting consultants' },
  { id: '24', code: 'ACC-24', name: 'Medical Expenses', category: 'Staff Welfare', monthlyBudget: 20000, description: 'First aid kits, emergency clinic support, and employee health aid' },
  { id: '25', code: 'ACC-25', name: 'TA & DA', category: 'Staff Welfare', monthlyBudget: 35000, description: 'Travel allowance and daily allowance for field business trips' },

  // Administrative
  { id: '26', code: 'ACC-26', name: 'Office Expenses', category: 'Administrative', monthlyBudget: 25000, description: 'Pantry supplies, toiletries, cleaning, and general office sundries' },
  { id: '27', code: 'ACC-27', name: 'Printing & Stationary', category: 'Administrative', monthlyBudget: 22000, description: 'Voucher pads, invoice books, A4 reams, toner cartridges, and pens' },
  { id: '28', code: 'ACC-28', name: 'Legal Expenses', category: 'Administrative', monthlyBudget: 20000, description: 'Retainer fees for corporate lawyer, notary, and regulatory compliance' },
  { id: '29', code: 'ACC-29', name: 'Insurance Premium', category: 'Administrative', monthlyBudget: 45000, description: 'Fire insurance, factory inventory cover, and vehicular third-party cover' },
  { id: '30', code: 'ACC-30', name: 'Postage & Courier', category: 'Administrative', monthlyBudget: 7500, description: 'Sundarban Courier, DHL, postal stamps, and sample deliveries' },
  { id: '31', code: 'ACC-31', name: 'Newspaper bill', category: 'Administrative', monthlyBudget: 1500, description: 'Daily national English & Bengali newspapers and business journals' },
  { id: '32', code: 'ACC-32', name: 'Advertisement', category: 'Administrative', monthlyBudget: 50000, description: 'Digital marketing, banner printing, trade expo participation, and leaflets' },
  { id: '33', code: 'ACC-33', name: 'Other Expenses', category: 'Administrative', monthlyBudget: 15000, description: 'Miscellaneous and contingency disbursements not classified elsewhere' },
];

export const INITIAL_DATABASES: DatabaseConfig[] = [
  {
    id: 'db-1',
    name: 'MainDatabase',
    catalog: 'MainDatabase',
    server: 'Jahid\\SQLEXPRESS',
    port: 1433,
    userId: 'interthaiuser',
    isActive: true,
    description: 'Primary Production & Sales DB for Architectural Glass & Aluminium',
  },
  {
    id: 'db-2',
    name: 'NewAmanat',
    catalog: 'NewAmanat',
    server: 'localhost\\SQLEXPRESS',
    port: 1433,
    userId: 'NewAmanatUser',
    isActive: false,
    description: 'Trading Branch Ledger & Commercial Invoicing',
  },
  {
    id: 'db-3',
    name: 'BuildBazaar',
    catalog: 'BuildBazaar',
    server: 'DESKTOP-FAVGLEB\\SQLEXPRESS',
    port: 1433,
    userId: 'astgdbmadmin',
    isActive: false,
    description: 'Construction Materials Procurement & Supplier Accounts',
  },
  {
    id: 'db-4',
    name: 'FleetBuy',
    catalog: 'FleetBuy',
    server: 'DESKTOP-DFJD360\\SQLEXPRESS01',
    port: 1434,
    userId: 'astgdbmadmin',
    isActive: false,
    description: 'Automobile & Logistics Fleet Operating Records',
  },
  {
    id: 'db-5',
    name: 'RestaurantManagementSystem',
    catalog: 'RestaurantManagementSystem',
    server: 'ASTGD\\SQLEXPRESS',
    port: 1433,
    userId: 'restaurantuser',
    isActive: false,
    description: 'Hospitality & Dining Outlets Cash Register',
  },
  {
    id: 'db-6',
    name: 'SalimEnterprise',
    catalog: 'SalimEnterprise',
    server: 'localhost\\SQLEXPRESS01',
    port: 1433,
    userId: 'businessmanagementuser',
    isActive: false,
    description: 'Hardware Wholesaling & Inventory Center',
  },
  {
    id: 'db-7',
    name: 'BusinessManagementBismillahOffice',
    catalog: 'BusinessManagementBismillahOffice',
    server: 'localhost\\SQLEXPRESS01',
    port: 1433,
    userId: 'bismillahuser',
    isActive: false,
    description: 'Head Office Central Accounting & Audit',
  },
  {
    id: 'db-8',
    name: 'ASTGDBusinessManagementEasyTest',
    catalog: 'ASTGDBusinessManagementEasyTest',
    server: '(localdb)\\mssqllocaldb',
    port: 1433,
    userId: 'Integrated Security',
    integratedSecurity: true,
    isActive: false,
    description: 'Developer Sandbox & Automated Integration Testing',
  },
];

export const INITIAL_VOUCHERS: ExpenseVoucher[] = [];
