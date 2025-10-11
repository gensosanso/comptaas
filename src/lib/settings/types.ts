export interface TaxRate {
  id: string;        // uuid or slug
  name: string;      // e.g., "Exonéré", "TVA CM 19,25%"
  rate: number;      // percent, e.g., 0, 19.25
  active: boolean;   // allow selection across app
}

export interface AppSettings {
  vatRates: TaxRate[];
  defaultVatId: string | null; // default rate to preselect on invoices
  allowNoTax: boolean;         // allow selecting 0% tax (exempt)
}
