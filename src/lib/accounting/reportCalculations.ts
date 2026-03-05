import { Entry } from '@/lib/journals/types';
import { Account, AccountType } from '@/lib/accounts/context';
import { parseISO, isWithinInterval, startOfYear, endOfYear, getYear, subYears } from 'date-fns';

export interface ReportItem {
  code: string;
  label: string;
  currentYear: number;
  previousYear: number;
  note?: string;
  type?: AccountType;
  // For Trial Balance
  debit?: number;
  credit?: number;
}

// Helper to round numbers to 2 decimal places
const round2 = (num: number) => Math.round(num * 100) / 100;

/**
 * Calculates account balances for a given period.
 * Returns a map of accountCode -> { debit: number, credit: number, balance: number }
 */
export const calculateAccountBalances = (
  entries: Entry[],
  accounts: Account[],
  period: string, // 'YYYY' format
  forBalanceSheet: boolean = false // If true, carries forward balances for balance sheet accounts
) => {
  const accountMap = new Map<string, Account>(accounts.map(acc => [acc.code, acc]));
  const periodYear = parseInt(period);
  const periodStartDate = startOfYear(new Date(periodYear, 0, 1));
  const periodEndDate = endOfYear(new Date(periodYear, 0, 1));

  const balances = new Map<string, { debit: number; credit: number; balance: number }>();

  // Initialize balances for all accounts
  accounts.forEach(acc => {
    balances.set(acc.code, { debit: 0, credit: 0, balance: 0 });
  });

  // For Balance Sheet, we need to consider entries from previous years
  // For Income Statement, only entries within the current period are relevant
  const relevantEntries = forBalanceSheet
    ? entries.filter(entry => {
        const entryYear = getYear(parseISO(entry.date));
        return entryYear <= periodYear; // Include all entries up to the end of the current period
      })
    : entries.filter(entry => {
        const entryDate = parseISO(entry.date);
        return isWithinInterval(entryDate, { start: periodStartDate, end: periodEndDate });
      });

  relevantEntries.forEach(entry => {
    entry.lignes.forEach(line => {
      const currentBalance = balances.get(line.compteCode!) || { debit: 0, credit: 0, balance: 0 };
      const account = accountMap.get(line.compteCode!);

      if (!account) return; // Skip if account not found in chart of accounts

      // Update total debits/credits for the period
      // This is primarily for Trial Balance, but useful here too.
      if (isWithinInterval(parseISO(entry.date), { start: periodStartDate, end: periodEndDate })) {
          if (line.debit > 0) currentBalance.debit += line.debit;
          if (line.credit > 0) currentBalance.credit += line.credit;
      }
      
      // Update balance
      // For assets and expenses, debit increases, credit decreases
      // For liabilities, equity, and revenue, credit increases, debit decreases
      if (account.type === 'ASSET' || account.type === 'EXPENSE') {
        currentBalance.balance += line.debit;
        currentBalance.balance -= line.credit;
      } else if (account.type === 'LIABILITY' || account.type === 'EQUITY' || account.type === 'REVENUE') {
        currentBalance.balance -= line.debit;
        currentBalance.balance += line.credit;
      }
      balances.set(line.compteCode!, currentBalance);
    });
  });

  // For P&L accounts (Revenue, Expense), reset balance at year start
  if (!forBalanceSheet) {
    accounts.filter(acc => acc.type === 'REVENUE' || acc.type === 'EXPENSE').forEach(acc => {
        const balance = balances.get(acc.code);
        if (balance) balance.balance = 0; // P&L accounts calculate for the period only
    });
  }


  return new Map([...balances.entries()].map(([code, { debit, credit, balance }]) => [
    code,
    { debit: round2(debit), credit: round2(credit), balance: round2(balance) }
  ]));
};


/**
 * Calculates the Balance Sheet for a given period.
 */
export const calculateBalanceSheet = (entries: Entry[], accounts: Account[], period: string) => {
  const accountBalances = calculateAccountBalances(entries, accounts, period, true); // True to carry forward balances
  const periodYear = parseInt(period);
  const previousPeriodYear = periodYear - 1;

  const getBalance = (code: string) => accountBalances.get(code)?.balance || 0;

  const assets: ReportItem[] = [
    // ACTIF IMMOBILISE (Classes 2)
    { code: "20", label: "Charges immobilisées", currentYear: getBalance("20"), previousYear: 0, type: 'ASSET' },
    { code: "21", label: "Immobilisations incorporelles", currentYear: getBalance("21"), previousYear: 0, type: 'ASSET' },
    { code: "22", label: "Terrains", currentYear: getBalance("22"), previousYear: 0, type: 'ASSET' },
    { code: "23", label: "Bâtiments, installations techniques", currentYear: getBalance("23"), previousYear: 0, type: 'ASSET' },
    { code: "24", label: "Matériel", currentYear: getBalance("24"), previousYear: 0, type: 'ASSET' },
    { code: "26", label: "Titres de participation", currentYear: getBalance("26"), previousYear: 0, type: 'ASSET' },
    { code: "27", label: "Autres immobilisations financières", currentYear: getBalance("27"), previousYear: 0, type: 'ASSET' },

    // ACTIF CIRCULANT (Classes 3, 4, 5)
    { code: "31", label: "Matières premières", currentYear: getBalance("31"), previousYear: 0, type: 'ASSET' },
    { code: "37", label: "Marchandises", currentYear: getBalance("37"), previousYear: 0, type: 'ASSET' },
    { code: "41", label: "Clients", currentYear: getBalance("41"), previousYear: 0, type: 'ASSET' },
    { code: "42", label: "Fournisseurs débiteurs", currentYear: getBalance("42"), previousYear: 0, type: 'ASSET' },
    { code: "43", label: "Personnel débiteur", currentYear: getBalance("43"), previousYear: 0, type: 'ASSET' },
    { code: "44", label: "État et collectivités publiques", currentYear: getBalance("44"), previousYear: 0, type: 'ASSET' }, // Could be liability too
    { code: "46", label: "Débiteurs divers", currentYear: getBalance("46"), previousYear: 0, type: 'ASSET' },
    { code: "50", label: "Titres de placement", currentYear: getBalance("50"), previousYear: 0, type: 'ASSET' },
    { code: "52", label: "Banques", currentYear: getBalance("52"), previousYear: 0, type: 'ASSET' },
    { code: "53", label: "Établissements financiers", currentYear: getBalance("53"), previousYear: 0, type: 'ASSET' },
    { code: "57", label: "Caisse", currentYear: getBalance("57"), previousYear: 0, type: 'ASSET' },
  ];

  const liabilities: ReportItem[] = [
    // CAPITAUX PROPRES (Classes 1)
    { code: "10", label: "Capital", currentYear: getBalance("10"), previousYear: 0, type: 'EQUITY' },
    { code: "11", label: "Réserves", currentYear: getBalance("11"), previousYear: 0, type: 'EQUITY' },
    { code: "12", label: "Report à nouveau", currentYear: getBalance("12"), previousYear: 0, type: 'EQUITY' },
    { code: "13", label: "Résultat net", currentYear: getBalance("13"), previousYear: 0, type: 'EQUITY' },

    // DETTES FINANCIERES (Classes 1)
    { code: "16", label: "Emprunts et dettes financières", currentYear: getBalance("16"), previousYear: 0, type: 'LIABILITY' },
    { code: "17", label: "Dettes de crédit-bail", currentYear: getBalance("17"), previousYear: 0, type: 'LIABILITY' },

    // DETTES CIRCULANTES (Classes 4, 5)
    { code: "40", label: "Fournisseurs", currentYear: getBalance("40"), previousYear: 0, type: 'LIABILITY' },
    { code: "42", label: "Personnel créditeur", currentYear: getBalance("42"), previousYear: 0, type: 'LIABILITY' },
    { code: "43", label: "Organismes sociaux", currentYear: getBalance("43"), previousYear: 0, type: 'LIABILITY' },
    { code: "44", label: "État et collectivités publiques", currentYear: getBalance("44"), previousYear: 0, type: 'LIABILITY' }, // Could be asset too
    { code: "47", label: "Créditeurs divers", currentYear: getBalance("47"), previousYear: 0, type: 'LIABILITY' },
    { code: "48", label: "Provisions pour risques", currentYear: getBalance("48"), previousYear: 0, type: 'LIABILITY' },
  ];

  const totalAssets = round2(assets.reduce((sum, item) => sum + item.currentYear, 0));
  const totalLiabilities = round2(liabilities.reduce((sum, item) => sum + item.currentYear, 0));

  // A simple check for balancing, in a real scenario this would be more complex
  if (totalAssets !== totalLiabilities) {
      console.warn(`Balance Sheet for ${period} does not balance: Assets ${totalAssets} vs Liabilities ${totalLiabilities}`);
  }

  return { assets, liabilities, totalAssets, totalLiabilities };
};

/**
 * Calculates the Income Statement (Compte de Résultat) for a given period.
 */
export const calculateIncomeStatement = (entries: Entry[], accounts: Account[], period: string) => {
  const accountBalances = calculateAccountBalances(entries, accounts, period, false); // False for P&L accounts (reset yearly)
  const periodYear = parseInt(period);
  
  const getPeriodNetChange = (code: string) => accountBalances.get(code)?.balance || 0;

  const products: ReportItem[] = [
    { code: "70", label: "Ventes de marchandises", currentYear: getPeriodNetChange("70"), previousYear: 0, type: 'REVENUE' },
    { code: "71", label: "Production stockée", currentYear: getPeriodNetChange("71"), previousYear: 0, type: 'REVENUE' },
    { code: "72", label: "Production immobilisée", currentYear: getPeriodNetChange("72"), previousYear: 0, type: 'REVENUE' },
    { code: "73", label: "Subventions d'exploitation", currentYear: getPeriodNetChange("73"), previousYear: 0, type: 'REVENUE' },
    { code: "74", label: "Autres produits", currentYear: getPeriodNetChange("74"), previousYear: 0, type: 'REVENUE' },
    { code: "77", label: "Produits financiers", currentYear: getPeriodNetChange("77"), previousYear: 0, type: 'REVENUE' },
    { code: "78", label: "Quote-part de subventions d'investissement virée au résultat", currentYear: getPeriodNetChange("78"), previousYear: 0, type: 'REVENUE' },
    { code: "79", label: "Produits exceptionnels", currentYear: getPeriodNetChange("79"), previousYear: 0, type: 'REVENUE' },
  ];

  const charges: ReportItem[] = [
    { code: "60", label: "Achats de marchandises", currentYear: getPeriodNetChange("60"), previousYear: 0, type: 'EXPENSE' },
    { code: "61", label: "Achats de matières premières", currentYear: getPeriodNetChange("61"), previousYear: 0, type: 'EXPENSE' },
    { code: "62", label: "Autres achats et charges externes", currentYear: getPeriodNetChange("62"), previousYear: 0, type: 'EXPENSE' },
    { code: "63", label: "Impôts, taxes et versements assimilés", currentYear: getPeriodNetChange("63"), previousYear: 0, type: 'EXPENSE' },
    { code: "64", label: "Charges de personnel", currentYear: getPeriodNetChange("64"), previousYear: 0, type: 'EXPENSE' },
    { code: "65", label: "Autres charges d'exploitation", currentYear: getPeriodNetChange("65"), previousYear: 0, type: 'EXPENSE' },
    { code: "66", label: "Coût des ventes", currentYear: getPeriodNetChange("66"), previousYear: 0, type: 'EXPENSE' },
    { code: "67", label: "Charges financières", currentYear: getPeriodNetChange("67"), previousYear: 0, type: 'EXPENSE' },
    { code: "68", label: "Dotations aux amortissements et provisions", currentYear: getPeriodNetChange("68"), previousYear: 0, type: 'EXPENSE' },
    { code: "69", label: "Charges exceptionnelles", currentYear: getPeriodNetChange("69"), previousYear: 0, type: 'EXPENSE' },
  ];

  const totalProducts = round2(products.reduce((sum, item) => sum + item.currentYear, 0));
  const totalCharges = round2(charges.reduce((sum, item) => sum + item.currentYear, 0));
  const netResult = round2(totalProducts - totalCharges);

  return { products, charges, totalProducts, totalCharges, netResult };
};

/**
 * Calculates the Trial Balance for a given period.
 */
export const calculateTrialBalance = (entries: Entry[], accounts: Account[], period: string) => {
  const accountBalances = calculateAccountBalances(entries, accounts, period, false); // Not carrying forward for TB
  const periodYear = parseInt(period);
  const periodStartDate = startOfYear(new Date(periodYear, 0, 1));
  const periodEndDate = endOfYear(new Date(periodYear, 0, 1));

  const trialBalanceItems: ReportItem[] = accounts.map(account => {
    const { debit, credit, balance } = accountBalances.get(account.code) || { debit: 0, credit: 0, balance: 0 };
    return {
      code: account.code,
      label: account.name,
      currentYear: balance, // Ending balance for TB
      previousYear: 0, // Not calculated here
      debit: debit,
      credit: credit,
    };
  });

  const totalDebits = round2(trialBalanceItems.reduce((sum, item) => sum + (item.debit || 0), 0));
  const totalCredits = round2(trialBalanceItems.reduce((sum, item) => sum + (item.credit || 0), 0));

  return { trialBalanceItems, totalDebits, totalCredits };
};

export interface CashFlowItem {
  label: string;
  amount: number;
  category: "operating" | "investing" | "financing";
}

/**
 * Calculates a simplified TAFIRE (Tableau Financier des Ressources et Emplois) for a given period.
 * This is a simplified direct method approach focusing on key cash movements.
 */
export const calculateTAFIRE = (entries: Entry[], accounts: Account[], period: string) => {
  const periodYear = parseInt(period);
  const previousPeriodYear = periodYear - 1;

  // Calculate Income Statement results for the current period
  const { netResult } = calculateIncomeStatement(entries, accounts, period);

  // Calculate opening and closing cash/bank balances
  const cashAccounts = accounts.filter(acc => acc.code.startsWith('5') && (acc.code === '57' || acc.code === '52')); // Caisse (57), Banques (52)

  // Balances at the end of the previous period (Opening Cash for current period)
  const balancesPrevYearEnd = calculateAccountBalances(entries, accounts, String(previousPeriodYear), true);
  let openingCash = 0;
  cashAccounts.forEach(acc => {
    openingCash += balancesPrevYearEnd.get(acc.code)?.balance || 0;
  });

  // Balances at the end of the current period (Closing Cash for current period)
  const balancesCurrentYearEnd = calculateAccountBalances(entries, accounts, period, true);
  let closingCash = 0;
  cashAccounts.forEach(acc => {
    closingCash += balancesCurrentYearEnd.get(acc.code)?.balance || 0;
  });

  const netCashFlowFromOperations = netResult; // Simplified: Use netResult as proxy for operational cash flow
  const netCashFlowFromInvesting = 0; // Placeholder for now - needs analysis of Class 2 accounts changes
  const netCashFlowFromFinancing = 0; // Placeholder for now - needs analysis of Class 1 accounts changes

  const netCashFlow = round2(closingCash - openingCash);

  const cashFlowItems: CashFlowItem[] = [
    // OPERATING ACTIVITIES
    { label: "Résultat net de l'exercice", amount: netResult, category: "operating" },
    { label: "Flux net de trésorerie lié aux opérations (simplifié)", amount: netCashFlowFromOperations, category: "operating" },
    // INVESTING ACTIVITIES
    { label: "Flux net de trésorerie lié aux investissements (simplifié)", amount: netCashFlowFromInvesting, category: "investing" },
    // FINANCING ACTIVITIES
    { label: "Flux net de trésorerie lié au financement (simplifié)", amount: netCashFlowFromFinancing, category: "financing" },
  ];

  const operatingCashFlow = round2(cashFlowItems
    .filter((item) => item.category === "operating")
    .reduce((sum, item) => sum + item.amount, 0));

  const investingCashFlow = round2(cashFlowItems
    .filter((item) => item.category === "investing")
    .reduce((sum, item) => sum + item.amount, 0));

  const financingCashFlow = round2(cashFlowItems
    .filter((item) => item.category === "financing")
    .reduce((sum, item) => sum + item.amount, 0));

  return { cashFlowItems, operatingCashFlow, investingCashFlow, financingCashFlow, netCashFlow, openingCash, closingCash };
};
