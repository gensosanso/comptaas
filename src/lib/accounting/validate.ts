export type Sens = 'debit' | 'credit';

export interface EntryLine {
  compte: string; // ex: "401", "512", "606"
  sens: Sens; // 'debit' | 'credit'
  montant: number; // > 0
  libelle?: string;
  piece?: string;
}

export interface ValidationOptions {
  eps?: number; // tolérance d'arrondi, ex: 0.01
  proposeBalancingLine?: boolean; // suggérer une contrepartie si écart léger
  suspenseAccount?: string; // ex: '471'
}

export interface BalanceResult {
  isBalanced: boolean;
  totalDebit: number;
  totalCredit: number;
  diff: number; // totalDebit - totalCredit (arrondi)
  errors: string[];
  proposedBalancingLine?: EntryLine; // si proposé
}

// Règle OHADA: numéro de compte = 1 à 4 chiffres, commence par 1..8
export function validateCompteOHADA(numero: string): boolean {
  const regex = /^[1-8]\d{0,3}$/;
  return regex.test(numero);
}

// Arrondi sûr pour éviter les artefacts de flottants
function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Valide l'équilibrage d'une écriture à double-partie et applique les règles de base.
 * - Somme débits = somme crédits (à la tolérance près)
 * - Montants strictement positifs
 * - Comptes OHADA valides
 */
export function validateDoubleEntry(
  lines: EntryLine[],
  options: ValidationOptions = {}
): BalanceResult {
  const eps = options.eps ?? 0.01;
  const errors: string[] = [];

  // 1) Checks basiques
  if (!Array.isArray(lines) || lines.length === 0) {
    errors.push('Aucune ligne saisie.');
    return {
      isBalanced: false,
      totalDebit: 0,
      totalCredit: 0,
      diff: 0,
      errors,
    };
  }

  for (let i = 0; i < lines.length; i++) {
    const L = lines[i];
    if (!validateCompteOHADA(L.compte)) {
      errors.push(`Ligne ${i + 1}: compte OHADA invalide (${L.compte}).`);
    }
    if (!(L.sens === 'debit' || L.sens === 'credit')) {
      errors.push(`Ligne ${i + 1}: sens invalide (${String(L.sens)}).`);
    }
    if (!(typeof L.montant === 'number') || !(L.montant > 0)) {
      errors.push(`Ligne ${i + 1}: montant doit être un nombre > 0.`);
    }
  }

  if (errors.length > 0) {
    return {
      isBalanced: false,
      totalDebit: 0,
      totalCredit: 0,
      diff: 0,
      errors,
    };
  }

  // 2) Agrégation
  let totalDebit = 0;
  let totalCredit = 0;
  for (const L of lines) {
    if (L.sens === 'debit') totalDebit += L.montant;
    else totalCredit += L.montant;
  }

  // 3) Équilibre
  totalDebit = round2(totalDebit);
  totalCredit = round2(totalCredit);
  const diff = round2(totalDebit - totalCredit);
  const withinTolerance = Math.abs(diff) <= eps;

  if (withinTolerance) {
    return {
      isBalanced: true,
      totalDebit,
      totalCredit,
      diff: 0,
      errors,
    };
  }

  // 4) Non-équilibré: proposer une contrepartie si demandé, sinon rejeter
  if (options.proposeBalancingLine) {
    const suspense = options.suspenseAccount ?? '471';
    if (!validateCompteOHADA(suspense)) {
      errors.push(
        `Compte de suspense invalide (${suspense}). Corrigez options.suspenseAccount.`
      );
      return {
        isBalanced: false,
        totalDebit,
        totalCredit,
        diff,
        errors,
      };
    }

    const proposed: EntryLine = {
      compte: suspense,
      sens: diff > 0 ? 'credit' : 'debit',
      montant: Math.abs(diff),
      libelle: "Ligne d’équilibrage automatique (compte d’attente)",
    };

    return {
      isBalanced: false,
      totalDebit,
      totalCredit,
      diff,
      errors,
      proposedBalancingLine: proposed,
    };
  }

  errors.push(
    `Écriture non équilibrée: totalDébit=${totalDebit.toFixed(2)}, totalCrédit=${totalCredit.toFixed(2)}, écart=${diff.toFixed(2)}.`
  );

  return {
    isBalanced: false,
    totalDebit,
    totalCredit,
    diff,
    errors,
  };
}

// Petit helper d'exemple d'utilisation
export function exampleUsage(): BalanceResult {
  return validateDoubleEntry(
    [
      { compte: '512', sens: 'debit', montant: 10000, libelle: 'Virement' },
      { compte: '706', sens: 'credit', montant: 10000, libelle: 'Ventes' },
    ],
    { eps: 0.01 }
  );
}
