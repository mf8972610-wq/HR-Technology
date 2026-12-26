export const DEFAULT_UNIT_STORAGE_KEY = 'hr_default_unit';

export interface UnitOption {
  value: string;
  label: string;
}

export const UNIT_OPTIONS: UnitOption[] = [
  { value: 'Yard', label: 'Yard / Goj' },
  { value: 'Sft', label: 'Sft (Sq. Ft.)' },
  { value: 'Pcs', label: 'Pcs (Pieces)' },
  { value: 'Kg', label: 'Kg (Kilogram)' },
  { value: 'Ft', label: 'Ft (Feet)' },
  { value: 'Meter', label: 'Meter' },
  { value: 'Box', label: 'Box' },
  { value: 'Set', label: 'Set' },
  { value: 'Roll', label: 'Roll' },
  { value: 'Bundle', label: 'Bundle' },
  { value: 'Crate', label: 'Crate' },
  { value: 'Tube', label: 'Tube' },
  { value: 'Bar', label: 'Bar' },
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
