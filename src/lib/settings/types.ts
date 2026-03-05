// K5: bloc d'adresse et identification réutilisable
export interface K5 {
  adresse: string;
  complement?: string;
  codePostal?: string;
  ville: string;
  pays: string;
  region?: string;
  telephone?: string;
  email?: string;
  siteWeb?: string;
  identifiantFiscal?: string;
}

export interface SocieteContact {
  id: string;
  civilite: 'M.' | 'Mme' | 'Mlle';
  nom: string;
  prenom: string;
  service?: string;
  fonction?: string;
  k5: K5;
}

export interface Company {
  id: string;
  raisonSociale: string;
  activite?: string;
  formeJuridique?: string;
  capital?: number;
  k5: K5;
  contacts: SocieteContact[];
  reportANouveaux: {
    compteOuvertureId?: string;
    compteBeneficeId?: string;
    comptePerteId?: string;
  };
}

export interface TaxRate {
  id: string;        // uuid or slug
  name: string;      // e.g., "Exonéré", "TVA CM 19,25%"
  rate: number;      // percent, e.g., 0, 19.25
  active: boolean;   // allow selection across app
  // Champs étendus (optionnels pour compat V1)
  sense?: 'collectee' | 'deductible';
  code?: string;           // code TVA défini par l'utilisateur
  accountId?: string;      // lien vers un compte du plan comptable
  type?: 'debit' | 'encaissement';
  precompteAchat?: boolean; // précompte sur achat applicable à ce taux
}

export interface AppSettings {
  // Société / multi-sociétés
  companies: Company[];
  activeCompanyId: string | null;

  // TVA
  vatRates: TaxRate[];
  defaultVatId: string | null; // default rate to preselect on invoices
  allowNoTax: boolean;         // allow selecting 0% tax (exempt)

  // Facturation
  clients?: Client[];
  articles?: Article[];
  invoices?: Invoice[];
}

// Fiches clients (paramétrage pour autofill facture)
export interface Client {
  id: string;
  raisonSociale: string;
  k5: K5;
  numero?: string; // code client
  emailFacturation?: string;
  telephone?: string;
  defaultVatId?: string | null; // préférence de taux
  conditionsPaiementJours?: number; // délai
}

// Catalogue d'articles léger
export interface Article {
  id: string;
  code?: string;
  name: string;
  price: number; // HT par défaut
  vatId?: string | null; // taux suggéré
}

// Facturation
export interface InvoiceLine {
  id: string;
  articleId?: string | null;
  description: string;
  quantity: number;
  unitPrice: number; // HT
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'cancelled';

export interface Invoice {
  id: string;
  number: string;
  companyId: string | null; // société émettrice
  clientId: string;
  issueDate: string; // ISO yyyy-mm-dd
  dueDate: string;   // ISO yyyy-mm-dd
  vatId: string | null;
  vatRate: number; // en %
  items: InvoiceLine[];
  subtotal: number; // HT
  taxAmount: number; // TVA
  total: number; // TTC
  notes?: string;
  status: InvoiceStatus;
}
