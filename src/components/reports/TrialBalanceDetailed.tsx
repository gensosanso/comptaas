import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { getDocs, listCurrencies } from '@/lib/store/localData';
import { convert, DEMO_RATES } from '@/lib/currency/fx';
import { toCsv, downloadCsv } from '@/lib/export/csv';
import { printElementToPdf } from '@/lib/export/pdf';

interface Row { account: string; label: string; debit: number; credit: number; balance: number; receivablesVol: number; payablesVol: number; }

const TrialBalanceDetailed: React.FC = () => {
  const [from, setFrom] = useState<string>('2025-07-01');
  const [to, setTo] = useState<string>('2025-12-31');
  const [currency, setCurrency] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [pivotCurrency, setPivotCurrency] = useState<string>('XAF');

  const docs = useMemo(() => getDocs({ range: { from, to }, field: 'dueDate', currency: currency || undefined, status: (status || undefined) as any }), [from, to, currency, status]);
  const docsPivot = useMemo(() => docs.map(d => ({
    ...d,
    amount: convert(d.amount, (d as any).currency, pivotCurrency, DEMO_RATES),
    paidAmount: convert(d.paidAmount, (d as any).currency, pivotCurrency, DEMO_RATES),
    currency: pivotCurrency,
  })), [docs, pivotCurrency]);

  const rows: Row[] = useMemo(() => {
    // Simplified mapping: receivables -> 411, payables -> 401
    let rDebit = 0, rCredit = 0, rVol = 0;
    let pDebit = 0, pCredit = 0, pVol = 0;
    for (const d of docsPivot) {
      const outstanding = Math.max(0, d.amount - d.paidAmount);
      if (d.type === 'receivable') {
        // Typically invoice posting: Debit 411 (customers), Credit 7xx; payment clears 411
        rDebit += outstanding; // net open debit on 411
        rVol += outstanding;   // volume créances
      } else {
        // Payables: Credit 401 (vendors) open balance
        pCredit += outstanding; // net open credit on 401
        pVol += outstanding;    // volume dettes
      }
    }
    const rBalance = rDebit - rCredit;
    const pBalance = pDebit - pCredit;
    return [
      { account: '411', label: 'Clients', debit: round2(rDebit), credit: round2(rCredit), balance: round2(rBalance), receivablesVol: round2(rVol), payablesVol: 0 },
      { account: '401', label: 'Fournisseurs', debit: round2(pDebit), credit: round2(pCredit), balance: round2(pBalance), receivablesVol: 0, payablesVol: round2(pVol) },
    ];
  }, [docsPivot]);

  const currencies = listCurrencies();
  const pivotOptions = Object.keys(DEMO_RATES);
  const fmt = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(n);

  const exportCsv = () => {
    const csv = toCsv(rows.map(r => ({ account: r.account, label: r.label, debit: r.debit, credit: r.credit, balance: r.balance, receivablesVol: r.receivablesVol, payablesVol: r.payablesVol })),
      ['account', 'label', 'debit', 'credit', 'balance', 'receivablesVol', 'payablesVol']);
    downloadCsv('trial-balance-detailed.csv', csv);
  };
  const exportPdf = () => printElementToPdf('trial-balance-detailed', 'Balance des comptes détaillée');

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Balance des comptes – Détail 411/401</h1>
      <p className="text-sm text-muted-foreground">Vue simplifiée par comptes auxiliaires principaux: 411 (Clients), 401 (Fournisseurs). Montants normalisés en devise pivot.</p>

      <Card className="p-4 space-y-4" id="trial-balance-detailed">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-end">
          <div>
            <label className="text-sm font-medium">Échéance de</label>
            <input type="date" className="border rounded-md p-2 w-full" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">à</label>
            <input type="date" className="border rounded-md p-2 w-full" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Devise source</label>
            <select className="border rounded-md p-2 w-full" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="">Toutes</option>
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Statut</label>
            <select className="border rounded-md p-2 w-full" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Tous</option>
              <option value="open">Ouvert</option>
              <option value="partial">Partiel</option>
              <option value="paid">Réglé</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Devise pivot</label>
            <select className="border rounded-md p-2 w-full" value={pivotCurrency} onChange={(e) => setPivotCurrency(e.target.value)}>
              {pivotOptions.map(pc => <option key={pc} value={pc}>{pc}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button className="border rounded-md px-3 py-2" onClick={exportCsv}>Export CSV</button>
            <button className="border rounded-md px-3 py-2" onClick={exportPdf}>Export PDF</button>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-7 text-xs font-medium text-muted-foreground">
          <div>Compte</div>
          <div>Libellé</div>
          <div className="text-right">Débit</div>
          <div className="text-right">Crédit</div>
          <div className="text-right">Solde</div>
          <div className="text-right">Vol. créances</div>
          <div className="text-right">Vol. dettes</div>
        </div>
        {rows.map(r => (
          <div key={r.account} className="grid grid-cols-7 text-sm py-1 border-b last:border-b-0">
            <div>{r.account}</div>
            <div>{r.label}</div>
            <div className="text-right">{fmt(r.debit)}</div>
            <div className="text-right">{fmt(r.credit)}</div>
            <div className="text-right">{fmt(r.balance)}</div>
            <div className="text-right">{fmt(r.receivablesVol)}</div>
            <div className="text-right">{fmt(r.payablesVol)}</div>
          </div>
        ))}
      </Card>
    </div>
  );
};

function round2(n: number) { return Math.round((n + Number.EPSILON) * 100) / 100; }

export default TrialBalanceDetailed;
