import type { AppSettings, TaxRate, Company, K5, Client, Article, Invoice } from './types';

const STORAGE_KEY = 'comptasaas:settings';

const DEFAULT_VAT_RATES: TaxRate[] = [
  { id: 'vat-0', name: 'Exonéré (0%)', rate: 0, active: true, sense: 'collectee', type: 'debit' },
  { id: 'vat-cm-19_25', name: 'TVA Cameroun 19,25%', rate: 19.25, active: true, sense: 'collectee', type: 'debit' },
];

const EMPTY_K5: K5 = {
  adresse: '',
  ville: '',
  pays: 'Cameroun',
};

const DEFAULT_COMPANIES: Company[] = [];
const DEFAULT_CLIENTS: Client[] = [];
const DEFAULT_ARTICLES: Article[] = [];
const DEFAULT_INVOICES: Invoice[] = [];

const DEFAULT_SETTINGS: AppSettings = {
  companies: DEFAULT_COMPANIES,
  activeCompanyId: null,
  vatRates: DEFAULT_VAT_RATES,
  defaultVatId: 'vat-cm-19_25',
  allowNoTax: true,
  clients: DEFAULT_CLIENTS,
  articles: DEFAULT_ARTICLES,
  invoices: DEFAULT_INVOICES,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as AppSettings;
    // basic shape guard / fallback
    const merged: AppSettings = {
      ...DEFAULT_SETTINGS,
      ...parsed,
      // ensure required arrays/fields exist
      companies: Array.isArray((parsed as any).companies) ? (parsed as any).companies : DEFAULT_COMPANIES,
      vatRates: Array.isArray(parsed.vatRates) ? parsed.vatRates : DEFAULT_VAT_RATES,
      activeCompanyId: (parsed as any).activeCompanyId ?? null,
      clients: Array.isArray((parsed as any).clients) ? (parsed as any).clients : DEFAULT_CLIENTS,
      articles: Array.isArray((parsed as any).articles) ? (parsed as any).articles : DEFAULT_ARTICLES,
      invoices: Array.isArray((parsed as any).invoices) ? (parsed as any).invoices : DEFAULT_INVOICES,
    };
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
