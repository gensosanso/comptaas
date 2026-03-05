export interface Journal {
  id: string;
  code: string; // e.g., ACH, VTE, BQ, CAI, OD
  intitule: string;
  type: 'Achat' | 'Vente' | 'Banque' | 'Caisse' | 'Paie' | 'OD' | 'Autre';
  actif: boolean;
}

export interface EntryLine {
  id: string;
  compteId?: string; // reference to AccountsContext id
  compteCode?: string; // redundancy for display
  libelle: string;
  debit: number; // >=0
  credit: number; // >=0
  lettrageId?: string | null;
}

export interface Entry {
  id: string;
  journalId: string;
  date: string; // ISO date (yyyy-mm-dd)
  piece?: string;
  facture?: string;
  reference?: string;
  tiersId?: string; // link to Tier
  compteId?: string; // main account if applicable
  companyId?: string | null; // owning company
  libelle: string;
  lignes: EntryLine[];
  status?: 'posted' | 'reversed' | 'draft'; // Default to 'posted' or set appropriately on creation
  reversesEntryId?: string; // Links this entry to the entry it reverses
  isReversal?: boolean; // Flag to indicate this entry is a reversal
  revertedByEntryId?: string; // Links the original entry to its reversal
}
