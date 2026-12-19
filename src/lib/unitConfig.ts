export const DEFAULT_UNIT_STORAGE_KEY = 'hr_default_unit';

export interface UnitOption {
  value: string;
  label: string;
}

export const UNIT_OPTIONS: UnitOption[] = [
  { value: 'গজ', label: 'গজ (Goj / Yard)' },
  { value: 'Sft', label: 'Sft (বর্গফুট)' },
  { value: 'Pcs', label: 'Pcs (পিস)' },
  { value: 'Kg', label: 'Kg (কেজি)' },
  { value: 'Ft', label: 'Ft (ফুট)' },
  { value: 'Meter', label: 'Meter (মিটার)' },
  { value: 'Box', label: 'Box (বক্স)' },
  { value: 'Set', label: 'Set (সেট)' },
  { value: 'Roll', label: 'Roll (রোল)' },
  { value: 'Bundle', label: 'Bundle (বান্ডেল)' },
  { value: 'Crate', label: 'Crate (ক্রেট)' },
  { value: 'Tube', label: 'Tube (টিউব)' },
  { value: 'Bar', label: 'Bar (বার)' },
];

export function getDefaultUnit(): string {
  try {
    return (localStorage.getItem(DEFAULT_UNIT_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setDefaultUnit(unit: string): void {
  try {
    localStorage.setItem(DEFAULT_UNIT_STORAGE_KEY, unit.trim());
    window.dispatchEvent(new Event('storage'));
  } catch {
    // ignore storage errors
  }
}
