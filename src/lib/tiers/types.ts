import type { K5 } from '@/lib/settings/types';

export type TierType = 'client' | 'fournisseur' | 'salarié' | 'autre';

export type PaymentMode = 'especes' | 'cheque' | 'virement';
export type PaymentTerm = 'sous_quinzaine' | 'apres_1_mois' | 'apres_2_mois' | 'custom_jours';

export function paymentTermToDays(term: PaymentTerm, customDays?: number): number {
  switch (term) {
    case 'sous_quinzaine':
      return 15;
    case 'apres_1_mois':
      return 30;
    case 'apres_2_mois':
      return 60;
    case 'custom_jours':
      return Math.max(0, customDays ?? 0);
    default:
      return 0;
  }
}

export interface TierContact {
  id: string;
  civilite: 'M.' | 'Mme' | 'Mlle';
  nom: string;
  prenom: string;
  service?: string;
  fonction?: string;
  k5: K5;
}

export interface TierBankInfo {
  id: string;
  banque: string;
  iban?: string;
  rib?: string;
  bic?: string;
  intituleCompte?: string;
}

export interface ConditionsReglement {
  delai: PaymentTerm;
  mode: PaymentMode;
  rappelDelai: boolean;
  customJours?: number; // utilisé si delai = custom_jours
}

export interface Tier {
  id: string;
  numeroCompte: string;
  intitule: string;
  type: TierType;
  compteCollectifId?: string; // référence vers un compte du plan (classe 4 par ex.)
  k5: K5;
  contacts: TierContact[];
  banques: TierBankInfo[];
  conditionsReglement: ConditionsReglement;
  actif: boolean;
}
