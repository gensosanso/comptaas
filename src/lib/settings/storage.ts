import type { AppSettings, TaxRate } from './types';

const STORAGE_KEY = 'comptasaas:settings';

const DEFAULT_VAT_RATES: TaxRate[] = [
  { id: 'vat-0', name: 'Exonéré (0%)', rate: 0, active: true },
  { id: 'vat-cm-19_25', name: 'TVA Cameroun 19,25%', rate: 19.25, active: true },
];

const DEFAULT_SETTINGS: AppSettings = {
  vatRates: DEFAULT_VAT_RATES,
  defaultVatId: 'vat-cm-19_25',
  allowNoTax: true,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as AppSettings;
    // basic shape guard / fallback
    if (!parsed.vatRates || !Array.isArray(parsed.vatRates)) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
