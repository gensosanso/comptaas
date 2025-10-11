// Temporary local store for demo/testing reports
// In a real app, replace with API/database queries

export type DocType = 'receivable' | 'payable';

export interface LocalDoc {
  id: string;
  type: DocType;
  partyId: string;
  partyName: string;
  issueDate: string; // ISO
  dueDate: string;   // ISO
  currency: string;  // e.g., XAF
  amount: number;    // TTC
  paidAmount: number;
  status?: 'open' | 'partial' | 'paid';
}

// Seed demo data
const DEMO_DOCS: LocalDoc[] = [
  { id: 'INV-001', type: 'receivable', partyId: 'C-A', partyName: 'Client A', issueDate: '2025-07-01', dueDate: '2025-08-01', currency: 'XAF', amount: 120000, paidAmount: 20000 },
  { id: 'INV-002', type: 'receivable', partyId: 'C-B', partyName: 'Client B', issueDate: '2025-07-15', dueDate: '2025-08-15', currency: 'XAF', amount: 50000, paidAmount: 0 },
  { id: 'INV-003', type: 'receivable', partyId: 'C-A', partyName: 'Client A', issueDate: '2025-08-05', dueDate: '2025-09-05', currency: 'XAF', amount: 30000, paidAmount: 0 },
  { id: 'INV-004', type: 'receivable', partyId: 'C-C', partyName: 'Client C', issueDate: '2025-09-01', dueDate: '2025-09-30', currency: 'XAF', amount: 80000, paidAmount: 40000 },
  { id: 'INV-005', type: 'receivable', partyId: 'C-D', partyName: 'Client D', issueDate: '2025-08-20', dueDate: '2025-09-20', currency: 'USD', amount: 200, paidAmount: 0 },
  { id: 'BILL-001', type: 'payable', partyId: 'F-X', partyName: 'Fournisseur X', issueDate: '2025-07-05', dueDate: '2025-08-05', currency: 'XAF', amount: 75000, paidAmount: 25000 },
  { id: 'BILL-002', type: 'payable', partyId: 'F-Y', partyName: 'Fournisseur Y', issueDate: '2025-07-12', dueDate: '2025-08-12', currency: 'XAF', amount: 40000, paidAmount: 0 },
  { id: 'BILL-003', type: 'payable', partyId: 'F-X', partyName: 'Fournisseur X', issueDate: '2025-09-10', dueDate: '2025-10-10', currency: 'XAF', amount: 60000, paidAmount: 0 },
  { id: 'BILL-004', type: 'payable', partyId: 'F-Z', partyName: 'Fournisseur Z', issueDate: '2025-08-18', dueDate: '2025-09-18', currency: 'EUR', amount: 150, paidAmount: 0 },
];

export interface DateRange {
  from?: string; // ISO date inclusive
  to?: string;   // ISO date inclusive
}

export interface DocsFilter {
  type?: DocType;
  range?: DateRange;
  // Filter by dueDate for aging scenarios by default
  field?: 'issueDate' | 'dueDate';
  // Additional filters
  currency?: string;       // e.g., 'XAF'
  partyId?: string;        // filter a specific party id
  partyNameContains?: string; // case-insensitive substring on partyName
  status?: 'open' | 'partial' | 'paid';
}

export function getDocs(filter: DocsFilter = {}): LocalDoc[] {
  const field = filter.field ?? 'dueDate';
  const from = filter.range?.from ? new Date(filter.range.from) : undefined;
  const to = filter.range?.to ? new Date(filter.range.to) : undefined;
  return DEMO_DOCS.filter((d) => {
    if (filter.type && d.type !== filter.type) return false;
    if (filter.currency && d.currency !== filter.currency) return false;
    if (filter.partyId && d.partyId !== filter.partyId) return false;
    if (filter.partyNameContains && !d.partyName.toLowerCase().includes(filter.partyNameContains.toLowerCase())) return false;
    if (filter.status) {
      const outstanding = Math.max(0, d.amount - d.paidAmount);
      const derived: 'open' | 'partial' | 'paid' = outstanding === 0 ? 'paid' : (d.paidAmount > 0 ? 'partial' : 'open');
      if (derived !== filter.status) return false;
    }
    if (from || to) {
      const v = new Date(d[field]);
      if (from && v < from) return false;
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        if (v > end) return false;
      }
    }
    return true;
  });
}

export function allDocs(): LocalDoc[] {
  return [...DEMO_DOCS];
}

export function listCurrencies(): string[] {
  return Array.from(new Set(DEMO_DOCS.map(d => d.currency)));
}

export interface PartyOption { id: string; name: string; type: DocType | 'any'; }
export function listParties(type: DocType | 'any' = 'any'): PartyOption[] {
  const filtered = type === 'any' ? DEMO_DOCS : DEMO_DOCS.filter(d => d.type === type);
  const map = new Map<string, PartyOption>();
  for (const d of filtered) {
    if (!map.has(d.partyId)) map.set(d.partyId, { id: d.partyId, name: d.partyName, type: d.type });
  }
  return Array.from(map.values()).sort((a,b)=> a.name.localeCompare(b.name));
}
